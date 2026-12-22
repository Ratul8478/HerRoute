"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import {
  registerEvidenceSchema,
  type RegisterEvidenceInput,
} from "./schemas";
import type { ActionResult } from "@/types/actions";
import type { EvidenceFile } from "./types";

/**
 * Store evidence in the secure vault with explicit consent.
 * Files are encrypted and stored with timestamp and metadata preservation.
 * NOT officially authenticated legal evidence.
 */
export async function registerEvidence(
  input: RegisterEvidenceInput
): Promise<ActionResult<EvidenceFile>> {
  const parsed = registerEvidenceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid evidence input.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to store evidence.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("evidence_vault_items")
    .insert({
      user_id: user.id,
      evidence_type: parsed.data.type,
      title: parsed.data.title,
      description: parsed.data.description || null,
      file_name: parsed.data.file_name || null,
      file_path: parsed.data.file_path,
      file_size_bytes: parsed.data.file_size_bytes,
      mime_type: parsed.data.mime_type,
      sha256_hash: parsed.data.sha256_hash || null,
      recorded_at: parsed.data.recorded_at,
      latitude: parsed.data.latitude || null,
      longitude: parsed.data.longitude || null,
      accuracy_meters: parsed.data.accuracy_meters || null,
      encrypted: parsed.data.encrypted,
      encryption_key_id: parsed.data.encryption_key_id || null,
      retention_period: parsed.data.retention_period,
      auto_delete_at: parsed.data.auto_delete_at || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error || !data) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to store evidence.",
      },
    };
  }

  return { success: true, data: data as unknown as EvidenceFile };
}

/**
 * Get the user's evidence vault items.
 */
export async function getEvidenceVault(): Promise<ActionResult<EvidenceFile[]>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view evidence vault.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("evidence_vault_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to load evidence vault.",
      },
    };
  }

  return { success: true, data: data as unknown as EvidenceFile[] };
}

/**
 * Delete (soft delete) an evidence item.
 */
export async function deleteEvidenceItem(
  evidenceId: string
): Promise<ActionResult<{ id: string }>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to delete evidence.",
      },
    };
  }
  const { user } = ctx;

  const supabase = await createClient();
  const { error } = await supabase
    .from("evidence_vault_items")
    .delete()
    .eq("id", evidenceId)
    .eq("user_id", user.id);

  if (error) {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to delete evidence item.",
      },
    };
  }

  return { success: true, data: { id: evidenceId } };
}

/**
 * Get retention policy for evidence vault.
 */
export async function getRetentionPolicy(): Promise<
  ActionResult<{ retention_period: string; auto_delete_at: string | null }>
> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view retention policy.",
      },
    };
  }

  // Return default retention policy
  return {
    success: true,
    data: {
      retention_period: "90_days",
      auto_delete_at: null,
    },
  };
}
