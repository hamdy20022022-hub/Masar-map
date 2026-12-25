-- MASAR production security hardening
-- Mirrors the migration applied to Supabase project ouawgyoolrozrlvepoze.
-- Public clients can read published content only; only authenticated admins can mutate content.

REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.destinations, public.destination_images, public.governorates,
  public.categories, public.site_images, public.site_settings,
  public.articles, public.reviews
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.destinations, public.destination_images, public.governorates,
  public.categories, public.site_images, public.site_settings, public.articles
TO authenticated;

GRANT INSERT (destination_id, name, rating, comment)
  ON TABLE public.reviews TO anon, authenticated;
GRANT UPDATE, DELETE ON TABLE public.reviews TO authenticated;
REVOKE ALL PRIVILEGES ON TABLE public.profiles FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

DROP POLICY IF EXISTS "Public read site settings" ON public.site_settings;
CREATE POLICY "Public read site settings"
  ON public.site_settings FOR SELECT TO anon, authenticated
  USING (key IN (
    'phone','phone_display','whatsapp','phone2','phone_display2','whatsapp2','email',
    'instagram','instagram_handle','facebook','x','youtube','tiktok','snapchat',
    'telegram','linkedin','custom1_label','custom1_url','custom2_label','custom2_url',
    'custom3_label','custom3_url','use_db_only'
  ));

ALTER TABLE public.reviews ALTER COLUMN approved SET DEFAULT false;
DROP POLICY IF EXISTS "Public add reviews" ON public.reviews;
CREATE POLICY "Public add reviews"
  ON public.reviews FOR INSERT TO anon, authenticated
  WITH CHECK (approved = false);

DROP POLICY IF EXISTS "Admins read masar images" ON storage.objects;
CREATE POLICY "Admins read masar images"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'masar-images' AND (SELECT public.is_admin()));

-- Storage schema is Supabase-managed; its object table remains RLS-enabled.
-- No anon policy exists on storage.objects. Public image downloads are intentional
-- because the masar-images bucket is configured as public.

-- Admin authorization helper is kept outside the exposed Data API schema.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
  );
$function$;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $function$ SELECT private.is_admin(); $function$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- Only anonymous visitors need public read/insert policies.
-- Authenticated admin access is covered by each table's "Admins manage ..." policy.
DROP POLICY IF EXISTS "Public read published articles" ON public.articles;
CREATE POLICY "Public read published articles" ON public.articles FOR SELECT TO anon USING (published = true);
DROP POLICY IF EXISTS "Public read Masar categories" ON public.categories;
CREATE POLICY "Public read Masar categories" ON public.categories FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read published destination images" ON public.destination_images;
CREATE POLICY "Public read published destination images" ON public.destination_images FOR SELECT TO anon
USING (EXISTS (SELECT 1 FROM public.destinations d WHERE d.id = destination_images.destination_id AND d.published = true));
DROP POLICY IF EXISTS "Public read published Masar destinations" ON public.destinations;
CREATE POLICY "Public read published Masar destinations" ON public.destinations FOR SELECT TO anon USING (published = true);
DROP POLICY IF EXISTS "Public read Masar governorates" ON public.governorates;
CREATE POLICY "Public read Masar governorates" ON public.governorates FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "Public read active site images" ON public.site_images;
CREATE POLICY "Public read active site images" ON public.site_images FOR SELECT TO anon USING (active = true);
DROP POLICY IF EXISTS "Public read site settings" ON public.site_settings;
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT TO anon
USING (key IN ('phone','phone_display','whatsapp','phone2','phone_display2','whatsapp2','email','instagram','instagram_handle','facebook','x','youtube','tiktok','snapchat','telegram','linkedin','custom1_label','custom1_url','custom2_label','custom2_url','custom3_label','custom3_url','use_db_only'));
DROP POLICY IF EXISTS "Public read approved reviews" ON public.reviews;
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT TO anon USING (approved = true);
DROP POLICY IF EXISTS "Public add reviews" ON public.reviews;
CREATE POLICY "Public add reviews" ON public.reviews FOR INSERT TO anon WITH CHECK (approved = false);

-- Require a real, verified Supabase Auth email for new visitor reviews.
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE OR REPLACE FUNCTION private.has_verified_email()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM auth.users u
    WHERE u.id = (SELECT auth.uid()) AND u.email_confirmed_at IS NOT NULL
  );
$function$;
REVOKE ALL ON FUNCTION private.has_verified_email() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.has_verified_email() TO authenticated;
REVOKE INSERT ON TABLE public.reviews FROM anon;
REVOKE INSERT (destination_id, name, rating, comment) ON TABLE public.reviews FROM anon;
GRANT INSERT (user_id, destination_id, name, rating, comment) ON TABLE public.reviews TO authenticated;
DROP POLICY IF EXISTS "Public add reviews" ON public.reviews;
DROP POLICY IF EXISTS "Verified users add pending reviews" ON public.reviews;
CREATE POLICY "Verified users add pending reviews" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND approved = false
    AND (SELECT private.has_verified_email())
  );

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
