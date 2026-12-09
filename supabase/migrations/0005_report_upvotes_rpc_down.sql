-- Down migration for 0005_report_upvotes_rpc.sql
DROP FUNCTION IF EXISTS public.increment_report_upvotes(uuid);
ALTER TABLE public.safety_reports DROP COLUMN IF EXISTS upvotes_count;
