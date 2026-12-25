-- MASAR: تقييمات وتعليقات الزوار.
-- نفّذ هذا الملف مرة واحدة في Supabase > SQL Editor (آمن لإعادة التشغيل).
-- يعتمد على الدالة public.is_admin() التي أنشأتها سابقًا لسياسات لوحة التحكم.

create table if not exists public.reviews (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid references auth.users(id) on delete set null,
  destination_id text        not null,                 -- معرّف الوجهة كما في الموقع (مثل old-sanaa أو UUID من القاعدة)
  name           text        not null,
  rating         smallint    not null,
  comment        text        not null,
  approved       boolean     not null default false,   -- لا يظهر التقييم إلا بعد اعتماد المدير
  created_at     timestamptz not null default now(),
  constraint reviews_rating_chk  check (rating between 1 and 5),
  constraint reviews_name_chk    check (char_length(btrim(name)) between 1 and 60),
  constraint reviews_comment_chk check (char_length(btrim(comment)) between 3 and 1000),
  constraint reviews_dest_chk    check (char_length(destination_id) between 1 and 100)
);

alter table public.reviews add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists reviews_destination_idx on public.reviews (destination_id, created_at desc);

alter table public.reviews enable row level security;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.has_verified_email()
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (select 1 from auth.users u where u.id = (select auth.uid()) and u.email_confirmed_at is not null);
$function$;
revoke all on function private.has_verified_email() from public, anon, authenticated;
grant execute on function private.has_verified_email() to authenticated;


-- الصلاحيات: الزوار يقرؤون المعتمد فقط؛ التعليق للمستخدمين ذوي البريد الموثّق فقط.
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (user_id, destination_id, name, rating, comment) on public.reviews to authenticated;
grant update, delete on public.reviews to authenticated;

drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews"
  on public.reviews for select to anon
  using (approved = true);

drop policy if exists "Public add reviews" on public.reviews;
drop policy if exists "Verified users add pending reviews" on public.reviews;
create policy "Verified users add pending reviews"
  on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()) and approved = false and (select private.has_verified_email()));

DROP POLICY IF EXISTS "Admins manage reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admins read all reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admins update reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admins delete reviews" ON public.reviews;
CREATE POLICY "Admins read all reviews" ON public.reviews
  FOR SELECT TO authenticated USING ((SELECT public.is_admin()));
CREATE POLICY "Admins update reviews" ON public.reviews
  FOR UPDATE TO authenticated USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));
CREATE POLICY "Admins delete reviews" ON public.reviews
  FOR DELETE TO authenticated USING ((SELECT public.is_admin()));
CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON public.reviews (user_id);

-- حذف أو إخفاء تعليق مسيء: من Table Editor > reviews احذف الصف أو اجعل approved = false.
--
-- التقييمات الجديدة تبدأ مخفية. اعتمد التقييم من لوحة الإدارة بتغيير approved إلى true.


-- Server-side throttle: one review per account every 30 seconds (cannot be bypassed by clearing browser storage).
CREATE OR REPLACE FUNCTION private.enforce_review_rate_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $function$
BEGIN
  IF NEW.user_id IS DISTINCT FROM (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'Review owner must match the signed-in user';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.reviews r
    WHERE r.user_id = NEW.user_id
      AND r.created_at > now() - interval '30 seconds'
  ) THEN
    RAISE EXCEPTION 'Please wait before submitting another review';
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION private.enforce_review_rate_limit() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS reviews_rate_limit_before_insert ON public.reviews;
CREATE TRIGGER reviews_rate_limit_before_insert
  BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION private.enforce_review_rate_limit();
