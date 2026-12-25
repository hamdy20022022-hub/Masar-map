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
