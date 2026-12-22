/**
 * HerRoute — Verified Safe Points Network Types
 * Verified local assistance points (pharmacies, shops, hospitals, colleges,
 * transport facilities) that provide safety support to women travelers.
 */

import type { ResourceType } from "@/types/database.types";
import type { PartnerType, PartnerStatus, VerificationStatus, ApprovalAction } from "@/types/database.types";

export interface PartnerRegistration {
  id: string;
  partner_type: PartnerType;
  organization_name: string;
  contact_person: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  destination_id: string | null;
  coordinates: unknown;
  operating_hours: Record<string, any> | null;
  is_open_24x7: boolean;
  assistance_guidelines: string;
  status: PartnerStatus;
  submitted_by: string | null;
  submitted_at: string;
  updated_at: string;
}

export interface PartnerRegistrationInsert {
  partner_type: PartnerType;
  organization_name: string;
  contact_person: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  destination_id: string | null;
  coordinates: unknown | null;
  operating_hours?: Record<string, any> | null;
  is_open_24x7?: boolean;
  assistance_guidelines: string;
  status?: PartnerStatus;
  submitted_by?: string | null;
  submitted_at?: string;
  updated_at?: string;
}

export interface PartnerVerification {
  id: string;
  partner_registration_id: string;
  verified_by: string | null;
  verification_status: VerificationStatus;
  document_checks: Record<string, any> | null;
  verification_notes: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PartnerApproval {
  id: string;
  partner_registration_id: string;
  actioned_by: string | null;
  action: ApprovalAction;
  reason_notes: string;
  suspended_until: string | null;
  created_at: string;
}

export interface PartnerView extends PartnerRegistration {
  verification_status: VerificationStatus;
  is_verified: boolean;
}

export interface PartnerFormInput {
  partner_type: PartnerType;
  organization_name: string;
  contact_person: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  destination_id: string | null;
  coordinates: { latitude: number; longitude: number } | null;
  operating_hours: Record<string, any> | null;
  is_open_24x7: boolean;
  assistance_guidelines: string;
}
