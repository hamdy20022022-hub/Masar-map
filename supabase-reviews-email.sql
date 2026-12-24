-- شغّله مرة واحدة في Supabase > SQL Editor بعد supabase-reviews.sql
alter table public.reviews add column if not exists user_id uuid default auth.uid();

-- تقييم واحد لكل حساب لكل مكان
create unique index if not exists reviews_one_per_user
  on public.reviews (user_id, destination_id) where user_id is not null;

revoke insert on public.reviews from anon;

drop policy if exists "Public add reviews" on public.reviews;
drop policy if exists "Verified email adds reviews" on public.reviews;
create policy "Verified email adds reviews"
  on public.reviews for insert to authenticated
  with check (
    approved = true
    and user_id = (select auth.uid())
    and coalesce((select auth.jwt()->>'email'), '') <> ''
  );
