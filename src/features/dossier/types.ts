export interface TravelerMedicalSummary {
  bloodGroup: string;
  allergies: string;
  preExistingConditions: string;
  emergencyMedications: string;
}

export interface TrustedContactSummary {
  name: string;
  relation: string;
  phone: string;
  altPhone?: string;
}

export interface StaySummary {
  propertyName: string;
  address: string;
  landlinePhone: string;
  checkInDate: string;
  roomNumber?: string;
}

export interface CityPoliceContact {
  city: string;
  stationName: string;
  address: string;
  landlinePhone: string;
  womenHelpdeskPhone: string;
}

export interface TripDossierData {
  travelerName: string;
  tripDestination: string;
  tripDates: string;
  medical: TravelerMedicalSummary;
  contacts: TrustedContactSummary[];
  stay: StaySummary;
  police: CityPoliceContact;
  legalRightsNotice: string;
}
