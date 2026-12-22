-- =============================================================================
-- Migration: 0006_sos_event_cancellation.sql
-- Description: Adds cancelled_at column to sos_events and fixes FK to reference profiles
-- =============================================================================

-- Add cancelled_at column for cancellation tracking
ALTER TABLE public.sos_events
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- Fix foreign key: sos_events.user_id should reference profiles (current app table), not legacy users
DO $$
BEGIN
  -- Drop existing FK if it references users table
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'sos_events_user_id_fkey'
      AND table_name = 'sos_events'
  ) THEN
    ALTER TABLE public.sos_events DROP CONSTRAINT sos_events_user_id_fkey;
  END IF;
END $$;

-- Add FK referencing profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'sos_events_user_id_fkey'
      AND table_name = 'sos_events'
  ) THEN
    ALTER TABLE public.sos_events
      ADD CONSTRAINT sos_events_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sos_events_user_triggered ON public.sos_events (user_id, triggered_at DESC);
CREATE INDEX IF NOT EXISTS idx_sos_events_status ON public.sos_events (status);

-- RLS already enabled on sos_events from migration 0001.
-- Policy sos_owner_rw allows owner full access. Cancellation covered by owner update policy.

COMMENT ON COLUMN public.sos_events.cancelled_at IS 'Timestamp when the user cancelled the SOS event (null if not cancelled).';
