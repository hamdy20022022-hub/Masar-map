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
