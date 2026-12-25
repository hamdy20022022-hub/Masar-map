-- MASAR: verified-email-only visitor reviews.
-- Applied to the live Supabase project; safe to re-run.
-- Supabase Auth must have Email Confirmations enabled for sign-up.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION private.has_verified_email()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = (SELECT auth.uid())
      AND u.email_confirmed_at IS NOT NULL
  );
$function$;

REVOKE ALL ON FUNCTION private.has_verified_email() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.has_verified_email() TO authenticated;

REVOKE INSERT ON TABLE public.reviews FROM anon;
REVOKE INSERT (destination_id, name, rating, comment) ON TABLE public.reviews FROM anon;
GRANT INSERT (user_id, destination_id, name, rating, comment)
  ON TABLE public.reviews TO authenticated;

DROP POLICY IF EXISTS "Public add reviews" ON public.reviews;
DROP POLICY IF EXISTS "Verified users add pending reviews" ON public.reviews;
CREATE POLICY "Verified users add pending reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND approved = false
    AND (SELECT private.has_verified_email())
  );

-- Public visitors may only read approved reviews.
-- Admin moderation remains covered by the existing "Admins manage reviews" policy.
