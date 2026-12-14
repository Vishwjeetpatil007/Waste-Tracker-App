import { FirebaseError } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebaseTemplate';
import { UserProfile, UserRole } from './types';

export const DEMO_ADMIN_EMAIL = 'admin@wastetrack.app';
export const DEMO_ADMIN_PASSWORD = 'Admin@123';

let currentUserProfile: UserProfile | null = null;
const pendingSignUpProfiles = new Map<string, UserProfile>();

function mapFirebaseAuthError(error: unknown): Error {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return new Error('An account with this email already exists. Please log in instead.');
      case 'auth/invalid-email':
        return new Error('Please enter a valid email address.');
      case 'auth/weak-password':
        return new Error('Password must be at least 6 characters long.');
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return new Error('Invalid email or password. Please check your credentials and try again.');
      case 'auth/too-many-requests':
        return new Error('Too many failed attempts. Please wait a moment and try again.');
      case 'auth/network-request-failed':
        return new Error('Network error. Please check your internet connection and try again.');
      default:
        return new Error(error.message || 'Authentication failed. Please try again.');
    }
  }
  return error instanceof Error ? error : new Error('Authentication failed. Please try again.');
}

async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const pending = pendingSignUpProfiles.get(uid);
  if (pending) {
    return pending;
  }

  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) {
    return null;
  }

  const data = snap.data() as Partial<UserProfile>;
  if (!data.uid || !data.email || !data.role) {
    return null;
  }

  return {
    uid: data.uid,
    name: data.name ?? data.email,
    email: data.email,
    role: data.role,
    createdAt: data.createdAt ?? new Date().toISOString(),
  };
}

export function getCurrentUser(): UserProfile | null {
  return currentUserProfile;
}

export function subscribeAuth(callback: (user: UserProfile | null) => void): () => void {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      currentUserProfile = null;
      callback(null);
      return;
    }

    try {
      const profile = await fetchUserProfile(fbUser.uid);
      currentUserProfile = profile;
      callback(profile);
    } catch {
      currentUserProfile = null;
      callback(null);
    }
  });
}

export async function signUpResident(input: {
  name: string;
  email: string;
  password: string;
}): Promise<UserProfile> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (name.length < 2 || name.length > 100) {
    throw new Error('Please enter your full name (between 2 and 100 characters).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profile: UserProfile = {
      uid: cred.user.uid,
      name,
      email,
      // Public sign-up strictly creates resident accounts only
      role: 'resident',
      createdAt: new Date().toISOString(),
    };

    pendingSignUpProfiles.set(cred.user.uid, profile);

    try {
      await Promise.all([
        updateProfile(cred.user, { displayName: name }),
        setDoc(doc(db, 'users', cred.user.uid), profile),
      ]);
    } finally {
      pendingSignUpProfiles.delete(cred.user.uid);
    }

    currentUserProfile = profile;
    return profile;
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }
}

export async function signInWithEmail(input: {
  email: string;
  password: string;
  expectedRole?: UserRole;
}): Promise<UserProfile> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    throw new Error('Please enter both your email address and password.');
  }

  let profile: UserProfile | null = null;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    profile = await fetchUserProfile(cred.user.uid);
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }

  if (!profile) {
    await signOut(auth);
    throw new Error(
      'User profile not found in Firestore. Ensure a document exists in the "users" collection for this account.'
    );
  }

  if (input.expectedRole && profile.role !== input.expectedRole) {
    await signOut(auth);
    currentUserProfile = null;
    if (input.expectedRole === 'admin') {
      throw new Error('Access denied. This account does not have administrator privileges.');
    }
    throw new Error('This is an administrator account. Please sign in through the Admin Login tab.');
  }

  currentUserProfile = profile;
  return profile;
}

export async function signOutUser(): Promise<void> {
  currentUserProfile = null;
  await signOut(auth);
}

export async function sendPasswordReset(emailInput: string): Promise<void> {
  const email = emailInput.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }
}
