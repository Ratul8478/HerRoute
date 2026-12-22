-- =============================================================================
-- HerRoute — Feature 07: Secure Evidence Vault
-- Product: India-First Women-First Travel Safety & Intelligence Platform
-- Standards: 100% Row Level Security, DPDP Compliance, Owner-Only Access
-- =============================================================================

-- Evidence vault items: user-controlled, client-side-encrypted media metadata.
-- The actual media bytes remain encrypted client-side (IndexedDB/localStorage);
-- this table stores metadata only (recordEvidence is metadata-only).
CREATE TABLE IF NOT EXISTS public.evidence_vault_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('photo', 'video', 'audio')),
  title TEXT NOT NULL,
  description TEXT,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  sha256_hash TEXT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ,
  consent_note TEXT,
  retention_period TEXT NOT NULL DEFAULT 'indefinite'
    CHECK (retention_period IN ('30_days', '90_days', '1_year', 'indefinite')),
  auto_delete_at TIMESTAMPTZ,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.evidence_vault_items ENABLE ROW LEVEL SECURITY;

-- Owner-only access: users manage their own evidence vault items.
CREATE POLICY evidence_vault_owner_manage ON public.evidence_vault_items
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_evidence_vault_user_created
  ON public.evidence_vault_items (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_evidence_vault_retention
  ON public.evidence_vault_items (auto_delete_at)
  WHERE is_deleted = FALSE;

-- Evidence vault shares: user-controlled sharing grants (who/what/until when).
CREATE TABLE IF NOT EXISTS public.evidence_vault_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_id UUID NOT NULL REFERENCES public.evidence_vault_items(id) ON DELETE CASCADE,
  shared_with_type TEXT NOT NULL CHECK (shared_with_type IN ('contact', 'phone', 'email')),
  shared_with_value TEXT NOT NULL,
  shared_with_name TEXT,
  shared_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE
);

ALTER TABLE public.evidence_vault_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY evidence_vault_shares_owner_manage ON public.evidence_vault_shares
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.evidence_vault_items evi
      WHERE evi.id = public.evidence_vault_shares.evidence_id
        AND evi.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.evidence_vault_items evi
      WHERE evi.id = public.evidence_vault_shares.evidence_id
        AND evi.user_id = auth.uid()
    )
  );

CREATE POLICY evidence_vault_shares_owner_read ON public.evidence_vault_shares
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.evidence_vault_items evi
      WHERE evi.id = public.evidence_vault_shares.evidence_id
        AND evi.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_evidence_vault_shares_evidence
  ON public.evidence_vault_shares (evidence_id);
