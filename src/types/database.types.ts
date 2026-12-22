export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "user" | "moderator" | "admin";
export type SafetyCategory =
  | "poor_lighting"
  | "harassment"
  | "safe_haven"
  | "police_assistance"
  | "transport_tip"
  | "general_hazard";
export type ReportStatus = "pending" | "approved" | "rejected" | "quarantined";
export type ResourceType =
  | "police_station"
  | "women_help_desk"
  | "hospital_24x7"
  | "pharmacy_24x7"
  | "transit_hub"
  | "safe_shelter";
export type TripStatus = "planned" | "active" | "completed" | "cancelled";
export type CheckInStatus = "pending" | "completed" | "missed" | "escalated";
export type NotificationChannel = "web_push" | "sms" | "email" | "in_app";
export type PartnerType =
  | "pharmacy"
  | "participating_shop"
  | "hospital"
  | "college"
  | "verified_organisation"
  | "participating_transport_facility";
export type PartnerStatus = "pending" | "approved" | "suspended" | "rejected";
export type VerificationStatus = "pending" | "verified" | "failed";
export type ApprovalAction = "approve" | "suspend" | "reinstate" | "reject";
export type LightingStatus = "functional" | "dim" | "broken" | "unknown" | "partial" | "non_functional";
export type TransportMode = "bus" | "metro" | "train" | "tram" | "auto" | "ferry" | "other";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          phone_hash: string;
          display_name: string;
          emergency_bio: string | null;
          city: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          phone_hash?: string;
          display_name: string;
          emergency_bio?: string | null;
          city?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          phone_hash?: string;
          display_name?: string;
          emergency_bio?: string | null;
          city?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_consents: {
        Row: {
          id: string;
          user_id: string;
          purpose_code: string;
          notice_version: string;
          granted_at: string;
          withdrawn_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          purpose_code: string;
          notice_version?: string;
          granted_at?: string;
          withdrawn_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          purpose_code?: string;
          notice_version?: string;
          granted_at?: string;
          withdrawn_at?: string | null;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          user_id: string;
          role: UserRole;
          assigned_at: string;
          assigned_by: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          role: UserRole;
          assigned_at?: string;
          assigned_by?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          role?: UserRole;
          assigned_at?: string;
          assigned_by?: string | null;
        };
        Relationships: [];
      };
      destinations: {
        Row: {
          id: string;
          name: string;
          state: string;
          country: string;
          center_coordinate: unknown;
          bounding_box: unknown | null;
          overview_text: string;
          last_verified_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          state: string;
          country?: string;
          center_coordinate: unknown;
          bounding_box?: unknown | null;
          overview_text: string;
          last_verified_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          state?: string;
          country?: string;
          center_coordinate?: unknown;
          bounding_box?: unknown | null;
          overview_text?: string;
          last_verified_at?: string;
        };
        Relationships: [];
      };
      destination_sources: {
        Row: {
          id: string;
          destination_id: string;
          source_name: string;
          source_url: string | null;
          published_at: string | null;
        };
        Insert: {
          id?: string;
          destination_id: string;
          source_name: string;
          source_url?: string | null;
          published_at?: string | null;
        };
        Update: {
          id?: string;
          destination_id?: string;
          source_name?: string;
          source_url?: string | null;
          published_at?: string | null;
        };
        Relationships: [];
      };
      safety_reports: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string | null;
          category: SafetyCategory;
          severity: number;
          title: string;
          description: string;
          coordinates: unknown;
          is_verified: boolean;
          status: ReportStatus;
          upvotes_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id?: string | null;
          category: SafetyCategory;
          severity: number;
          title: string;
          description: string;
          coordinates: unknown;
          is_verified?: boolean;
          status?: ReportStatus;
          upvotes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          destination_id?: string | null;
          category?: SafetyCategory;
          severity?: number;
          title?: string;
          description?: string;
          coordinates?: unknown;
          is_verified?: boolean;
          status?: ReportStatus;
          upvotes_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      report_evidence: {
        Row: {
          id: string;
          report_id: string;
          storage_path: string;
          file_mime: string;
          file_size_bytes: number;
          sha256_hash: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_id: string;
          storage_path: string;
          file_mime: string;
          file_size_bytes: number;
          sha256_hash: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          report_id?: string;
          storage_path?: string;
          file_mime?: string;
          file_size_bytes?: number;
          sha256_hash?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      report_flags: {
        Row: {
          id: string;
          report_id: string;
          flagger_id: string;
          reason: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_id: string;
          flagger_id: string;
          reason: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          report_id?: string;
          flagger_id?: string;
          reason?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      moderation_actions: {
        Row: {
          id: string;
          moderator_id: string;
          report_id: string;
          action: string;
          reason_notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          moderator_id: string;
          report_id: string;
          action: string;
          reason_notes: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          moderator_id?: string;
          report_id?: string;
          action?: string;
          reason_notes?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      local_resources: {
        Row: {
          id: string;
          destination_id: string;
          name: string;
          resource_type: ResourceType;
          phone_primary: string;
          phone_secondary: string | null;
          address: string;
          coordinates: unknown;
          is_open_24x7: boolean;
          verified_by_team: boolean;
          last_audited_at: string;
          partner_registration_id: string | null;
          operating_hours: Json | null;
        };
        Insert: {
          id?: string;
          destination_id: string;
          name: string;
          resource_type: ResourceType;
          phone_primary: string;
          phone_secondary?: string | null;
          address: string;
          coordinates: unknown;
          is_open_24x7?: boolean;
          verified_by_team?: boolean;
          last_audited_at?: string;
          partner_registration_id?: string | null;
          operating_hours?: Json | null;
        };
        Update: {
          id?: string;
          destination_id?: string;
          name?: string;
          resource_type?: ResourceType;
          phone_primary?: string;
          phone_secondary?: string | null;
          address?: string;
          coordinates?: unknown;
          is_open_24x7?: boolean;
          verified_by_team?: boolean;
          last_audited_at?: string;
          partner_registration_id?: string | null;
          operating_hours?: Json | null;
        };
        Relationships: [];
      };
      resource_sources: {
        Row: {
          id: string;
          resource_id: string;
          source_name: string;
          verified_document_url: string | null;
        };
        Insert: {
          id?: string;
          resource_id: string;
          source_name: string;
          verified_document_url?: string | null;
        };
        Update: {
          id?: string;
          resource_id?: string;
          source_name?: string;
          verified_document_url?: string | null;
        };
        Relationships: [];
      };
      trips: {
        Row: {
          id: string;
          user_id: string;
          destination_id: string | null;
          title: string;
          start_date: string;
          end_date: string;
          status: TripStatus;
          share_token: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          destination_id?: string | null;
          title: string;
          start_date: string;
          end_date: string;
          status?: TripStatus;
          share_token?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          destination_id?: string | null;
          title?: string;
          start_date?: string;
          end_date?: string;
          status?: TripStatus;
          share_token?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_stops: {
        Row: {
          id: string;
          trip_id: string;
          stop_order: number;
          name: string;
          coordinates: unknown | null;
          arrival_time: string | null;
          departure_time: string | null;
        };
        Insert: {
          id?: string;
          trip_id: string;
          stop_order?: number;
          name: string;
          coordinates?: unknown | null;
          arrival_time?: string | null;
          departure_time?: string | null;
        };
        Update: {
          id?: string;
          trip_id?: string;
          stop_order?: number;
          name?: string;
          coordinates?: unknown | null;
          arrival_time?: string | null;
          departure_time?: string | null;
        };
        Relationships: [];
      };
      trusted_contacts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          relationship: string;
          phone: string;
          email: string | null;
          is_verified: boolean;
          notify_by_sms: boolean;
          notify_by_email: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          relationship: string;
          phone: string;
          email?: string | null;
          is_verified?: boolean;
          notify_by_sms?: boolean;
          notify_by_email?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          relationship?: string;
          phone?: string;
          email?: string | null;
          is_verified?: boolean;
          notify_by_sms?: boolean;
          notify_by_email?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      trip_shares: {
        Row: {
          id: string;
          trip_id: string;
          trusted_contact_id: string;
          can_view_live_location: boolean;
          can_view_checkins: boolean;
          expires_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          trusted_contact_id: string;
          can_view_live_location?: boolean;
          can_view_checkins?: boolean;
          expires_at: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          trusted_contact_id?: string;
          can_view_live_location?: boolean;
          can_view_checkins?: boolean;
          expires_at?: string;
        };
        Relationships: [];
      };
      trip_checkins: {
        Row: {
          id: string;
          trip_id: string;
          scheduled_for: string;
          grace_period_minutes: number;
          status: CheckInStatus;
          completed_at: string | null;
          check_in_note: string | null;
          check_in_coordinates: unknown | null;
          escalated_at: string | null;
        };
        Insert: {
          id?: string;
          trip_id: string;
          scheduled_for: string;
          grace_period_minutes?: number;
          status?: CheckInStatus;
          completed_at?: string | null;
          check_in_note?: string | null;
          check_in_coordinates?: unknown | null;
          escalated_at?: string | null;
        };
        Update: {
          id?: string;
          trip_id?: string;
          scheduled_for?: string;
          grace_period_minutes?: number;
          status?: CheckInStatus;
          completed_at?: string | null;
          check_in_note?: string | null;
          check_in_coordinates?: unknown | null;
          escalated_at?: string | null;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          recipient_user_id: string | null;
          recipient_contact_id: string | null;
          channel: NotificationChannel;
          title: string;
          body: string;
          status: string;
          sent_at: string;
        };
        Insert: {
          id?: string;
          recipient_user_id?: string | null;
          recipient_contact_id?: string | null;
          channel: NotificationChannel;
          title: string;
          body: string;
          status?: string;
          sent_at?: string;
        };
        Update: {
          id?: string;
          recipient_user_id?: string | null;
          recipient_contact_id?: string | null;
          channel?: NotificationChannel;
          title?: string;
          body?: string;
          status?: string;
          sent_at?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string;
          ip_address: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id: string;
          ip_address?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string;
          ip_address?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: string;
          razorpay_customer_id: string | null;
          razorpay_subscription_id: string | null;
          status: string;
          current_period_end: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan?: string;
          razorpay_customer_id?: string | null;
          razorpay_subscription_id?: string | null;
          status?: string;
          current_period_end?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan?: string;
          razorpay_customer_id?: string | null;
          razorpay_subscription_id?: string | null;
          status?: string;
          current_period_end?: string | null;
        };
        Relationships: [];
      };
      deletion_requests: {
        Row: {
          id: string;
          user_id: string;
          requested_at: string;
          status: string;
          scheduled_purge_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          requested_at?: string;
          status?: string;
          scheduled_purge_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          requested_at?: string;
          status?: string;
          scheduled_purge_at?: string;
          completed_at?: string | null;
        };
        Relationships: [];
      };
      partner_registrations: {
        Row: {
          id: string;
          partner_type: PartnerType;
          organization_name: string;
          contact_person: string;
          contact_email: string;
          contact_phone: string;
          address: string;
          destination_id: string;
          coordinates: unknown;
          operating_hours: Json;
          is_open_24x7: boolean;
          assistance_guidelines: string;
          status: PartnerStatus;
          submitted_by: string | null;
          submitted_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          partner_type: PartnerType;
          organization_name: string;
          contact_person: string;
          contact_email: string;
          contact_phone: string;
          address: string;
          destination_id: string;
          coordinates: unknown;
          operating_hours?: Json;
          is_open_24x7?: boolean;
          assistance_guidelines: string;
          status?: PartnerStatus;
          submitted_by?: string | null;
          submitted_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          partner_type?: PartnerType;
          organization_name?: string;
          contact_person?: string;
          contact_email?: string;
          contact_phone?: string;
          address?: string;
          destination_id?: string;
          coordinates?: unknown;
          operating_hours?: Json;
          is_open_24x7?: boolean;
          assistance_guidelines?: string;
          status?: PartnerStatus;
          submitted_by?: string | null;
          submitted_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      partner_verifications: {
        Row: {
          id: string;
          partner_registration_id: string;
          verified_by: string | null;
          verification_status: VerificationStatus;
          document_checks: Json;
          verification_notes: string | null;
          verified_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          partner_registration_id: string;
          verified_by?: string | null;
          verification_status?: VerificationStatus;
          document_checks?: Json;
          verification_notes?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          partner_registration_id?: string;
          verified_by?: string | null;
          verification_status?: VerificationStatus;
          document_checks?: Json;
          verification_notes?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      partner_approvals: {
        Row: {
          id: string;
          partner_registration_id: string;
          actioned_by: string | null;
          action: ApprovalAction;
          reason_notes: string;
          suspended_until: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          partner_registration_id: string;
          actioned_by?: string | null;
          action: ApprovalAction;
          reason_notes: string;
          suspended_until?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          partner_registration_id?: string;
          actioned_by?: string | null;
          action?: ApprovalAction;
          reason_notes?: string;
          suspended_until?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      sos_events: {
        Row: {
          id: string;
          user_id: string;
          trip_id: string | null;
          triggered_at: string;
          geolocation: unknown;
          status: string;
          escalation_log: unknown;
          cancelled_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          trip_id?: string | null;
          triggered_at?: string;
          geolocation?: unknown;
          status?: string;
          escalation_log?: unknown;
          cancelled_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          trip_id?: string | null;
          triggered_at?: string;
          geolocation?: unknown;
          status?: string;
          escalation_log?: unknown;
          cancelled_at?: string | null;
        };
        Relationships: [];
      };
      guardian_invitations: {
        Row: {
          id: string;
          inviter_user_id: string;
          traveler_user_id: string;
          guardian_phone: string;
          trusted_contact_id: string | null;
          invitation_token: string | null;
          status: string;
          accepted_at: string | null;
          rejected_at: string | null;
          expires_at: string;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          inviter_user_id: string;
          traveler_user_id: string;
          guardian_phone: string;
          trusted_contact_id?: string | null;
          invitation_token?: string | null;
          status?: string;
          accepted_at?: string | null;
          rejected_at?: string | null;
          expires_at?: string;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          inviter_user_id?: string;
          traveler_user_id?: string;
          guardian_phone?: string;
          trusted_contact_id?: string | null;
          invitation_token?: string | null;
          status?: string;
          accepted_at?: string | null;
          rejected_at?: string | null;
          expires_at?: string;
          updated_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      location_sharing_sessions: {
        Row: {
          id: string;
          traveler_user_id: string;
          guardian_user_id: string;
          trip_id: string | null;
          guardian_contact_id: string | null;
          is_active: boolean;
          started_at: string;
          ended_at: string | null;
          terminated_at: string | null;
          terminated_by: string | null;
          expires_at: string | null;
          updated_at: string;
          created_at: string;
          trip_title: string | null;
          trip_status: string | null;
          guardian_name: string | null;
          guardian_phone: string | null;
        };
        Insert: {
          id?: string;
          traveler_user_id: string;
          guardian_user_id: string;
          trip_id?: string | null;
          guardian_contact_id?: string | null;
          is_active?: boolean;
          started_at?: string;
          ended_at?: string | null;
          terminated_at?: string | null;
          terminated_by?: string | null;
          expires_at?: string | null;
          updated_at?: string;
          created_at?: string;
          trip_title?: string | null;
          trip_status?: string | null;
          guardian_name?: string | null;
          guardian_phone?: string | null;
        };
        Update: {
          id?: string;
          traveler_user_id?: string;
          guardian_user_id?: string;
          trip_id?: string | null;
          guardian_contact_id?: string | null;
          is_active?: boolean;
          started_at?: string;
          ended_at?: string | null;
          terminated_at?: string | null;
          terminated_by?: string | null;
          expires_at?: string | null;
          updated_at?: string;
          created_at?: string;
          trip_title?: string | null;
          trip_status?: string | null;
          guardian_name?: string | null;
          guardian_phone?: string | null;
        };
        Relationships: [];
      };
      guardian_acknowledgements: {
        Row: {
          id: string;
          alert_id: string;
          guardian_id: string;
          notification_id: string | null;
          guardian_contact_id: string | null;
          trip_id: string | null;
          acknowledged: boolean;
          status: string;
          delivered_at: string | null;
          read_at: string | null;
          acknowledged_at: string | null;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          alert_id: string;
          guardian_id: string;
          notification_id?: string | null;
          guardian_contact_id?: string | null;
          trip_id?: string | null;
          acknowledged?: boolean;
          status?: string;
          delivered_at?: string | null;
          read_at?: string | null;
          acknowledged_at?: string | null;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          alert_id?: string;
          guardian_id?: string;
          notification_id?: string | null;
          guardian_contact_id?: string | null;
          trip_id?: string | null;
          acknowledged?: boolean;
          status?: string;
          delivered_at?: string | null;
          read_at?: string | null;
          acknowledged_at?: string | null;
          updated_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      evidence_vault_items: {
        Row: {
          id: string;
          user_id: string;
          evidence_type: string;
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
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          evidence_type: string;
          title: string;
          description?: string | null;
          file_name?: string | null;
          file_path: string;
          file_size_bytes: number;
          mime_type: string;
          sha256_hash?: string | null;
          recorded_at?: string;
          latitude?: number | null;
          longitude?: number | null;
          accuracy_meters?: number | null;
          encrypted?: boolean;
          encryption_key_id?: string | null;
          retention_period?: string;
          auto_delete_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          evidence_type?: string;
          title?: string;
          description?: string | null;
          file_name?: string | null;
          file_path?: string;
          file_size_bytes?: number;
          mime_type?: string;
          sha256_hash?: string | null;
          recorded_at?: string;
          latitude?: number | null;
          longitude?: number | null;
          accuracy_meters?: number | null;
          encrypted?: boolean;
          encryption_key_id?: string | null;
          retention_period?: string;
          auto_delete_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_nearby_resources: {
        Args: { user_lat: number; user_lng: number; radius_meters?: number };
        Returns: Array<{
          id: string;
          destination_id: string;
          name: string;
          resource_type: ResourceType;
          phone_primary: string;
          phone_secondary: string | null;
          address: string;
          latitude: number;
          longitude: number;
          distance_meters: number;
          is_open_24x7: boolean;
          verified_by_team: boolean;
        }>;
      };
      get_nearby_safety_reports: {
        Args: { user_lat: number; user_lng: number; radius_meters?: number };
        Returns: Array<{
          id: string;
          category: SafetyCategory;
          severity: number;
          title: string;
          description: string;
          latitude: number;
          longitude: number;
          distance_meters: number;
          is_verified: boolean;
          created_at: string;
        }>;
      };
      get_shared_trip_by_token: {
        Args: { p_share_token: string };
        Returns: Array<{
          id: string;
          title: string;
          start_date: string;
          end_date: string;
          status: TripStatus;
          notes: string | null;
          destination_id: string;
          traveler_display_name: string;
          stops: Json;
        }>;
      };
      increment_report_upvotes: {
        Args: { report_id: string };
        Returns: number;
      };
      get_nearby_verified_safe_points: {
        Args: { user_lat: number; user_lng: number; radius_meters?: number };
        Returns: Array<{
          id: string;
          partner_registration_id: string;
          partner_type: PartnerType;
          organization_name: string;
          contact_phone: string;
          address: string;
          latitude: number;
          longitude: number;
          distance_meters: number;
          is_open_24x7: boolean;
          operating_hours: Json;
          assistance_guidelines: string;
        }>;
      };
      get_nearby_street_lighting: {
        Args: { user_lat: number; user_lng: number; radius_meters?: number };
        Returns: Array<{
          id: string;
          pole_id: string | null;
          status: LightingStatus;
          brightness_level: string | null;
          latitude: number;
          longitude: number;
          distance_meters: number;
          last_verified_at: string;
          verified_by_team: boolean;
          source: string | null;
          notes: string | null;
        }>;
      };
      get_nearby_public_transport_stops: {
        Args: { user_lat: number; user_lng: number; radius_meters?: number };
        Returns: Array<{
          id: string;
          stop_name: string;
          transport_mode: TransportMode;
          routes: string[];
          operator: string | null;
          serves_night_service: boolean;
          latitude: number;
          longitude: number;
          distance_meters: number;
          last_verified_at: string;
          verified_by_team: boolean;
          source: string | null;
          notes: string | null;
        }>;
      };
    };
    Enums: {
      user_role: UserRole;
      safety_category: SafetyCategory;
      report_status: ReportStatus;
      resource_type: ResourceType;
      trip_status: TripStatus;
      checkin_status: CheckInStatus;
      notification_channel: NotificationChannel;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
