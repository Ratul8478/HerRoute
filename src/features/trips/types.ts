import type { TripStatus } from "@/types/database.types";

export interface TripStop {
  id: string;
  tripId: string;
  stopOrder: number;
  name: string;
  arrivalTime: string | null;
  departureTime: string | null;
}

export interface Trip {
  id: string;
  userId: string;
  destinationId: string | null;
  destinationName?: string;
  title: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  shareToken: string;
  notes: string | null;
  stops: TripStop[];
  createdAt: string;
  updatedAt: string;
}

export interface SharedTripView {
  tripTitle: string;
  travelerDisplayName: string;
  destinationName: string;
  destinationState: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  stops: TripStop[];
  notes: string | null;
  emergencyHotlines: Array<{ name: string; number: string }>;
  verifiedAt: string;
}
