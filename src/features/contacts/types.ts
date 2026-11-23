export interface TrustedContact {
  id: string;
  userId: string;
  name: string;
  relationship: "Parent" | "Sister" | "Brother" | "Partner" | "Friend" | "Guardian" | "Other";
  phone: string;
  email: string | null;
  isVerified: boolean;
  notifyBySms: boolean;
  notifyByEmail: boolean;
  createdAt: string;
}

export type RelationshipType = TrustedContact["relationship"];
