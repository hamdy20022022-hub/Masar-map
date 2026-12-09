-- MASAR: تقييمات وتعليقات الزوار.
-- نفّذ هذا الملف مرة واحدة في Supabase > SQL Editor (آمن لإعادة التشغيل).
-- يعتمد على الدالة public.is_admin() التي أنشأتها سابقًا لسياسات لوحة التحكم.

create table if not exists public.reviews (
  id             uuid primary key default gen_random_uuid(),
  destination_id text        not null,                 -- معرّف الوجهة كما في الموقع (مثل old-sanaa أو UUID من القاعدة)
  name           text        not null,
  rating         smallint    not null,
  comment        text        not null,
  approved       boolean     not null default true,    -- false = مخفي عن العامة
  created_at     timestamptz not null default now(),
  constraint reviews_rating_chk  check (rating between 1 and 5),
  constraint reviews_name_chk    check (char_length(btrim(name)) between 1 and 60),
  constraint reviews_comment_chk check (char_length(btrim(comment)) between 3 and 1000),
  constraint reviews_dest_chk    check (char_length(destination_id) between 1 and 100)
);

create index if not exists reviews_destination_idx on public.reviews (destination_id, created_at desc);

alter table public.reviews enable row level security;

-- صلاحيات: الجميع يقرأ، والزائر يستطيع إدخال الأعمدة الأربعة فقط (لا يستطيع تزوير التاريخ أو حالة الاعتماد)
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (destination_id, name, rating, comment) on public.reviews to anon, authenticated;
grant update, delete on public.reviews to authenticated;   -- مقيّدة بسياسة المدير أدناه

drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews"
  on public.reviews for select to anon, authenticated
  using (approved = true);

drop policy if exists "Public add reviews" on public.reviews;
create policy "Public add reviews"
  on public.reviews for insert to anon, authenticated
  with check (approved = true);

drop policy if exists "Admins manage reviews" on public.reviews;
create policy "Admins manage reviews"
  on public.reviews for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- حذف أو إخفاء تعليق مسيء: من Table Editor > reviews احذف الصف أو اجعل approved = false.
--
-- (اختياري) اعتماد يدوي قبل النشر — فعّله فقط إن أردت مراجعة كل تعليق:
--   alter table public.reviews alter column approved set default false;
--   drop policy "Public add reviews" on public.reviews;
--   create policy "Public add reviews" on public.reviews for insert to anon, authenticated with check (approved = false);
--   ثم غيّر approved إلى true للتعليقات المقبولة من Table Editor.
