import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { CustomerAccount } from '../types';
import { handleFirestoreError, OperationType } from './orderService';

const googleProvider = new GoogleAuthProvider();

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogleCustomer(): Promise<CustomerAccount> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  return await ensureCustomerAccountProfile(user, {
    name: user.displayName || 'ELORIA Customer',
    email: user.email || '',
  });
}

export async function signInWithEmailCustomer(
  email: string,
  password: string
): Promise<CustomerAccount> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return await ensureCustomerAccountProfile(result.user, {
    name: result.user.displayName || email.split('@')[0],
    email: result.user.email || email.trim(),
  });
}

export async function registerWithEmailCustomer(params: {
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
  address: string;
}): Promise<CustomerAccount> {
  const result = await createUserWithEmailAndPassword(
    auth,
    params.email.trim(),
    params.password
  );
  if (params.name.trim()) {
    await updateProfile(result.user, { displayName: params.name.trim() }).catch(() => {});
  }
  return await saveCustomerAccountProfile({
    uid: result.user.uid,
    name: params.name.trim(),
    email: params.email.trim(),
    phone: params.phone.trim(),
    city: params.city || 'Bahawalpur',
    address: params.address.trim(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
}

export async function signOutCustomer(): Promise<void> {
  await signOut(auth);
}

export async function fetchCustomerAccountProfile(uid: string): Promise<CustomerAccount | null> {
  const path = `customer_accounts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'customer_accounts', uid));
    if (!snap.exists()) return null;
    return snap.data() as CustomerAccount;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function saveCustomerAccountProfile(profile: CustomerAccount): Promise<CustomerAccount> {
  const path = `customer_accounts/${profile.uid}`;
  try {
    const payload: CustomerAccount = {
      ...profile,
      updated_at: new Date().toISOString(),
    };
    await setDoc(doc(db, 'customer_accounts', profile.uid), payload, { merge: true });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return profile;
  }
}

export async function ensureCustomerAccountProfile(
  user: User,
  defaults: { name: string; email: string }
): Promise<CustomerAccount> {
  const existing = await fetchCustomerAccountProfile(user.uid).catch(() => null);
  if (existing) return existing;

  const now = new Date().toISOString();
  const initial: CustomerAccount = {
    uid: user.uid,
    name: defaults.name || user.displayName || 'Customer',
    email: defaults.email || user.email || '',
    phone: '',
    city: 'Bahawalpur',
    address: '',
    created_at: now,
    updated_at: now,
  };
  return await saveCustomerAccountProfile(initial);
}

export function formatAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const msg = err instanceof Error ? err.message : String(err);
  if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). Please use Continue with Google or Guest Checkout below!';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Please switch to Sign In.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect email or password. Please check and try again.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters long.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign-in window was closed. Please try again.';
  }
  return msg || 'Authentication failed. Please try again.';
}
