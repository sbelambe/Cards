import {
  signInAnonymously,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth';
import { auth } from './config';

export async function signInAsGuest(displayName: string): Promise<User> {
  const result = await signInAnonymously(auth);
  await updateProfile(result.user, { displayName });
  return result.user;
}

export function subscribeToAuthState(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export function getCurrentUser(): User | null {
  return auth.currentUser;
}

export async function signOut(): Promise<void> {
  await auth.signOut();
}
