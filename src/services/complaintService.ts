import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebaseTemplate';
import { uploadComplaintPhoto } from './storageService';
import {
  Complaint,
  ComplaintCounts,
  ComplaintStatus,
  CreateComplaintInput,
  TimelineEntry,
  UserProfile,
  VALID_STATUS_TRANSITIONS,
} from './types';

const COMPLAINTS_COLLECTION = 'complaints';

function generateComplaintId(): string {
  const year = new Date().getFullYear();
  const digits = Math.floor(1000 + Math.random() * 9000);
  const suffix = Date.now().toString(36).slice(-3).toUpperCase();
  return `WTA-${year}-${digits}${suffix}`;
}

function sortNewestFirst(list: Complaint[]): Complaint[] {
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function subscribeComplaintsForUser(
  user: UserProfile,
  onData: (complaints: Complaint[]) => void,
  onError?: (error: Error) => void
): () => void {
  const complaintsRef = collection(db, COMPLAINTS_COLLECTION);
  const q =
    user.role === 'admin'
      ? query(complaintsRef, orderBy('createdAt', 'desc'))
      : query(complaintsRef, where('residentId', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as Complaint);
      onData(sortNewestFirst(items));
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function createComplaint(
  resident: UserProfile,
  input: CreateComplaintInput,
  onUploadProgress?: (percent: number) => void
): Promise<Complaint> {
  if (resident.role !== 'resident') {
    throw new Error('Only resident accounts can submit waste complaints.');
  }

  const title = input.title.trim();
  const address = input.address.trim();
  const description = input.description.trim();

  if (title.length < 4 || title.length > 120) {
    throw new Error('Complaint title must be between 4 and 120 characters.');
  }
  if (address.length < 4 || address.length > 240) {
    throw new Error('Please provide a clear address or nearby landmark.');
  }
  if (description.length > 1000) {
    throw new Error('Description cannot exceed 1,000 characters.');
  }

  const complaintId = generateComplaintId();

  // Upload validated photo to Cloud Storage first
  const uploaded = await uploadComplaintPhoto(
    resident.uid,
    complaintId,
    input.photoFile,
    onUploadProgress
  );

  const now = new Date().toISOString();
  const initialEntry: TimelineEntry = {
    id: `tl_${Date.now().toString(36)}`,
    status: 'Submitted',
    note: 'Complaint submitted by resident and awaiting sanitation review.',
    updatedByName: resident.name,
    updatedByRole: 'resident',
    createdAt: now,
  };

  const complaint: Complaint = {
    id: complaintId,
    residentId: resident.uid,
    residentName: resident.name,
    residentEmail: resident.email,
    title,
    description,
    address,
    gps: input.gps,
    photoStorageKey: uploaded.photoStorageKey,
    photoUrl: uploaded.photoUrl,
    photoFileName: uploaded.photoFileName,
    photoSizeBytes: uploaded.photoSizeBytes,
    // Security invariant: all new complaints start strictly as Submitted
    status: 'Submitted',
    createdAt: now,
    updatedAt: now,
    timeline: [initialEntry],
  };

  await setDoc(doc(db, COMPLAINTS_COLLECTION, complaintId), complaint);
  return complaint;
}

export async function listComplaintsForResident(resident: UserProfile): Promise<Complaint[]> {
  const q = query(
    collection(db, COMPLAINTS_COLLECTION),
    where('residentId', '==', resident.uid)
  );
  const snapshot = await getDocs(q);
  const items = snapshot.docs.map((d) => d.data() as Complaint);
  return sortNewestFirst(items);
}

export async function listAllComplaintsForAdmin(admin: UserProfile): Promise<Complaint[]> {
  if (admin.role !== 'admin') {
    throw new Error('Permission denied: administrator access required.');
  }
  const q = query(
    collection(db, COMPLAINTS_COLLECTION),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  const items = snapshot.docs.map((d) => d.data() as Complaint);
  return sortNewestFirst(items);
}

export async function getComplaintById(
  complaintId: string,
  viewer: UserProfile
): Promise<Complaint | null> {
  const snap = await getDoc(doc(db, COMPLAINTS_COLLECTION, complaintId));
  if (!snap.exists()) return null;

  const found = snap.data() as Complaint;
  if (viewer.role !== 'admin' && found.residentId !== viewer.uid) {
    throw new Error('Permission denied: you can only view your own complaints.');
  }
  return found;
}

export function computeComplaintCounts(complaints: Complaint[]): ComplaintCounts {
  let submitted = 0;
  let inProgress = 0;
  let resolved = 0;

  for (const item of complaints) {
    if (item.status === 'Submitted') submitted += 1;
    else if (item.status === 'In Progress') inProgress += 1;
    else if (item.status === 'Resolved') resolved += 1;
  }

  return {
    total: complaints.length,
    submitted,
    inProgress,
    resolved,
  };
}

export async function updateComplaintStatus(
  admin: UserProfile,
  complaintId: string,
  nextStatus: ComplaintStatus,
  adminNote: string
): Promise<Complaint> {
  if (admin.role !== 'admin') {
    throw new Error('Permission denied: only administrators can update complaint statuses.');
  }

  const trimmedNote = adminNote.trim();
  if (trimmedNote.length > 600) {
    throw new Error('Admin note cannot exceed 600 characters.');
  }

  const complaintRef = doc(db, COMPLAINTS_COLLECTION, complaintId);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(complaintRef);
    if (!snap.exists()) {
      throw new Error(`Complaint ${complaintId} was not found.`);
    }

    const current = snap.data() as Complaint;
    const allowedNext = VALID_STATUS_TRANSITIONS[current.status];
    if (!allowedNext.includes(nextStatus)) {
      throw new Error(
        `Cannot transition complaint from "${current.status}" to "${nextStatus}".`
      );
    }

    const now = new Date().toISOString();
    const defaultNote =
      nextStatus === 'In Progress'
        ? 'Sanitation crew assigned and cleanup is underway.'
        : 'Uncollected waste cleared and location verified as resolved.';

    const entry: TimelineEntry = {
      id: `tl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      status: nextStatus,
      note: trimmedNote || defaultNote,
      updatedByName: admin.name,
      updatedByRole: 'admin',
      createdAt: now,
    };

    const nextTimeline = [...current.timeline, entry];
    tx.update(complaintRef, {
      status: nextStatus,
      updatedAt: now,
      timeline: nextTimeline,
    });

    return {
      ...current,
      status: nextStatus,
      updatedAt: now,
      timeline: nextTimeline,
    };
  });
}
