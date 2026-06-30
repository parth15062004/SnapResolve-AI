// src/types.ts

export type CivicCategory = 'Public Works' | 'Sanitation' | 'Electricity';

export type ReportStatus = 'Pending' | 'Assigned' | 'Resolved';

export interface GPSCoordinates {
  latitude: number;
  longitude: number;
}

export interface Report {
  id?: string;
  issue: string;
  category: CivicCategory;
  severity: number;
  technicalDescription: string; // From AI
  description: string;          // User-provided description
  imageUrl: string;
  status: ReportStatus;
  state: string;
  district: string;
  ward: string;
  reportedBy: string;
  reportedByEmail: string;
  phoneNumber: string;
  gps: GPSCoordinates;
  createdAt: string;
  clusterId?: string;
  campaignHashtag?: string;
  isClustered?: boolean;
  grievanceId?: string;
  resolutionTimeHours?: number;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  state: string;
  district: string;
  ward: string;
}
