export type UserRole = 'resident' | 'admin';

export type ComplaintStatus = 'Submitted' | 'In Progress' | 'Resolved';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface GpsCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface TimelineEntry {
  id: string;
  status: ComplaintStatus;
  note: string;
  updatedByName: string;
  updatedByRole: UserRole;
  createdAt: string;
}

export interface Complaint {
  id: string;
  residentId: string;
  residentName: string;
  residentEmail: string;
  title: string;
  description: string;
  address: string;
  gps: GpsCoordinates | null;
  photoStorageKey: string;
  photoUrl: string;
  photoFileName: string;
  photoSizeBytes: number;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEntry[];
}

export interface CreateComplaintInput {
  title: string;
  address: string;
  description: string;
  gps: GpsCoordinates | null;
  photoFile: File;
}

export interface ComplaintCounts {
  total: number;
  submitted: number;
  inProgress: number;
  resolved: number;
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const VALID_STATUS_TRANSITIONS: Record<ComplaintStatus, ComplaintStatus[]> = {
  Submitted: ['In Progress', 'Resolved'],
  'In Progress': ['Resolved'],
  Resolved: [],
};
