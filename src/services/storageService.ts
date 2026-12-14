import { FirebaseError } from 'firebase/app';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '../lib/firebaseTemplate';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from './types';

export interface PhotoValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePhotoFile(file: File | null): PhotoValidationResult {
  if (!file) {
    return { valid: false, error: 'Please attach a photo of the uncollected waste.' };
  }

  const isAllowedType = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type);
  if (!isAllowedType) {
    return {
      valid: false,
      error: 'Unsupported image format. Please choose a JPG, PNG, or WebP file.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Image is too large (${sizeMb} MB). Maximum allowed file size is 5 MB.`,
    };
  }

  return { valid: true };
}

export interface UploadedPhotoResult {
  photoStorageKey: string;
  photoUrl: string;
  photoFileName: string;
  photoSizeBytes: number;
}

const MAX_FIRESTORE_IMAGE_DIMENSION = 1200;
const MAX_FIRESTORE_DATA_URL_LENGTH = 750_000;

async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load image for compression.'));
      el.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_FIRESTORE_IMAGE_DIMENSION / Math.max(img.width, img.height)
    );
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image canvas.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    if (dataUrl.length > MAX_FIRESTORE_DATA_URL_LENGTH) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.55);
    }
    if (dataUrl.length > MAX_FIRESTORE_DATA_URL_LENGTH) {
      throw new Error('Compressed image is still too large for Firestore. Please choose a smaller photo.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadComplaintPhoto(
  userId: string,
  complaintId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedPhotoResult> {
  const check = validatePhotoFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const photoStorageKey = `complaints/${userId}/${complaintId}/${safeName}`;
  const storageRef = ref(storage, photoStorageKey);

  const task = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
  });

  try {
    await new Promise<void>((resolve, reject) => {
      task.on(
        'state_changed',
        (snapshot) => {
          if (snapshot.totalBytes > 0) {
            const percent = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            onProgress?.(percent);
          }
        },
        (error) => reject(error),
        () => resolve()
      );
    });

    const photoUrl = await getDownloadURL(task.snapshot.ref);
    onProgress?.(100);

    return {
      photoStorageKey,
      photoUrl,
      photoFileName: file.name,
      photoSizeBytes: file.size,
    };
  } catch (error) {
    if (error instanceof FirebaseError && error.code === 'storage/unauthorized') {
      throw new Error(
        'Permission denied by Firebase Storage rules. Ensure storage.rules is published in Firebase Console.'
      );
    }

    // On Firebase's free Spark plan, Cloud Storage is not provisioned (storage/unknown).
    // Fall back to compressing the photo and storing it directly in the Firestore document.
    if (error instanceof FirebaseError && error.code === 'storage/unknown') {
      onProgress?.(50);
      const dataUrl = await compressImageToDataUrl(file);
      onProgress?.(100);
      return {
        photoStorageKey,
        photoUrl: dataUrl,
        photoFileName: file.name,
        photoSizeBytes: file.size,
      };
    }

    throw error;
  }
}

export async function loadComplaintPhotoUrl(photoStorageKey: string, fallbackUrl: string): Promise<string> {
  if (fallbackUrl && !fallbackUrl.startsWith('idb://')) {
    return fallbackUrl;
  }

  if (!photoStorageKey) {
    return '';
  }

  try {
    return await getDownloadURL(ref(storage, photoStorageKey));
  } catch {
    return '';
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
