-- =============================================================================
-- Migration: 0007_sos_notification_delivery_tracking.sql
-- Description: Links notifications to SOS events for server-confirmed delivery tracking
-- =============================================================================

-- Link each notification to the SOS event it originated from
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS sos_event_id UUID REFERENCES public.sos_events(id) ON DELETE CASCADE;

-- Indexes for delivery tracking lookups
CREATE INDEX IF NOT EXISTS idx_notifications_sos_event ON public.notifications (sos_event_id);
CREATE INDEX IF NOT EXISTS idx_notifications_status_sent_at ON public.notifications (status, sent_at DESC);

-- Comment
COMMENT ON COLUMN public.notifications.sos_event_id IS 'The SOS event this notification was triggered by, for server-confirmed delivery tracking.';

COMMENT ON COLUMN public.notifications.status IS 'Delivery lifecycle: queued (accepted for sending), sent (handed to channel), delivered (confirmed received), failed (channel error).';
