/**
 * HerRoute — Secure Evidence Vault Types
 * Secure audio/video/photo storage with explicit consent, encryption,
 * timestamp preservation, and user-controlled sharing/deletion.
 * NOT officially authenticated legal evidence.
 */

export type EvidenceType = "audio" | "video" | "photo";
export type EvidenceStatus = "pending" | "encrypted" | "shared" | "deleted";

export interface EvidenceFile {
  id: string;
  user_id: string;
  type: EvidenceType;
  title: string;
  description: string | null;
  file_name: string | null;
  file_path: string;
  file_size_bytes: number;
  mime_type: string;
  sha256_hash: string | null;
  recorded_at: string;
  latitude: number | null;
  longitude: number | null;
  accuracy_meters: number | null;
  encrypted: boolean;
  encryption_key_id: string | null;
  retention_period: string;
  auto_delete_at: string | null;
  is_deleted: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EvidenceFormInput {
  type: EvidenceType;
  title: string;
  description?: string | null;
  file_name: string | null;
  file_path: string;
  file_size_bytes: number;
  mime_type: string;
  sha256_hash: string | null;
  recorded_at: string;
  latitude: number | null;
  longitude: number | null;
  accuracy_meters: number | null;
  encrypted: boolean;
  encryption_key_id: string | null;
  retention_period: string;
  auto_delete_at: string | null;
  consent_given: boolean;
  consent_timestamp: string;
  consent_note: string | null;
}

export interface EvidenceRetentionPolicy {
  retention_period: string;
  auto_delete_at: string | null;
}

/**
 * Client-side alias for EvidenceFile used by offline storage layer.
 * Keeps the same shape for compatibility with lib/offline/evidence-vault.ts.
 */
export type EvidenceItem = EvidenceFile;
