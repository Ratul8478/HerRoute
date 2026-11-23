/**
 * HerRoute — Legal Rights & Police Interaction Types
 * Real-world legal protections for women travelers under Indian Law
 */

export interface StatutoryRight {
  id: string;
  title: string;
  legalSection: string;
  badge: string;
  summary: string;
  tacticalQuoteToOfficer: string;
  escalationPath: string;
}

export interface LegalAuthorityContact {
  id: string;
  agencyName: string;
  jurisdiction: string;
  tollFreeNumber: string;
  whatsappNumber?: string;
  website: string;
  purpose: string;
}

export interface FirDraftData {
  incidentType: string;
  incidentDate: string;
  incidentTime: string;
  incidentCity: string;
  incidentLocation: string;
  complainantName: string;
  complainantPhone: string;
  accusedDescription: string;
  witnessDetails: string;
  narrativeFacts: string;
  evidenceItems: string;
}
