-- =============================================================================
-- Migration: 0005_report_upvotes_rpc.sql
-- Description: Adds safety_reports.upvotes_count and the increment_report_upvotes
-- RPC that upvoteSafetyReportAction already calls (it previously failed silently
-- at runtime and fell back to the in-memory store).
-- =============================================================================

ALTER TABLE public.safety_reports
  ADD COLUMN IF NOT EXISTS upvotes_count integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.increment_report_upvotes(report_id uuid)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  UPDATE public.safety_reports
  SET upvotes_count = COALESCE(upvotes_count, 0) + 1,
      updated_at = now()
  WHERE id = report_id
  RETURNING upvotes_count;
$$;

GRANT EXECUTE ON FUNCTION public.increment_report_upvotes(uuid) TO authenticated;
