import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { AdminUserRecord } from '../types/restaurant';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from './firebaseClient';

const BOOTSTRAP_OWNER_EMAIL = 'bittomaurya0@gmail.com';
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export interface AdminSessionState {
  authReady: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  adminProfile: AdminUserRecord | null;
}

export async function verifyAdminRecord(user: User | null): Promise<{
  isAuthorizedAdmin: boolean;
  adminProfile: AdminUserRecord | null;
}> {
  if (!user || !user.emailVerified) {
    return { isAuthorizedAdmin: false, adminProfile: null };
  }

  try {
    const adminRef = doc(db, 'admins', user.uid);
    const snap = await getDoc(adminRef);

    if (snap.exists()) {
      const data = snap.data() as AdminUserRecord;
      if (data.active) {
        return { isAuthorizedAdmin: true, adminProfile: data };
      }
      return { isAuthorizedAdmin: false, adminProfile: null };
    }

    // Bootstrapped owner email verified by Firestore rules
    if (user.email?.toLowerCase() === BOOTSTRAP_OWNER_EMAIL.toLowerCase()) {
      const bootstrapRecord: AdminUserRecord = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Maison de Curry Owner',
        role: 'super_admin',
        active: true,
      };
      // Register verified owner doc so subsequent checks resolve cleanly
      await setDoc(adminRef, {
        ...bootstrapRecord,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { isAuthorizedAdmin: true, adminProfile: bootstrapRecord };
    }

    return { isAuthorizedAdmin: false, adminProfile: null };
  } catch (error) {
    // Non-admins querying /admins/{uid} may get permission denied if not owner
    console.warn('Admin verification check denied:', error);
    return { isAuthorizedAdmin: false, adminProfile: null };
  }
}

export async function signInAdminWithGoogle(): Promise<AdminSessionState> {
  const cred = await signInWithPopup(auth, googleProvider);
  const verification = await verifyAdminRecord(cred.user);
  return {
    authReady: true,
    user: cred.user,
    ...verification,
  };
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAdminSession(
  callback: (state: AdminSessionState) => void
): () => void {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({
        authReady: true,
        user: null,
        isAuthorizedAdmin: false,
        adminProfile: null,
      });
      return;
    }
    const verification = await verifyAdminRecord(user);
    callback({
      authReady: true,
      user,
      ...verification,
    });
  });
}

export async function listAuthorizedAdmins(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function upsertAuthorizedAdmin(
  record: Omit<AdminUserRecord, 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `admins/${record.uid}`;
  try {
    const ref = doc(db, 'admins', record.uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        email: record.email.trim(),
        displayName: record.displayName.trim(),
        role: record.role,
        active: record.active,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...record,
        email: record.email.trim(),
        displayName: record.displayName.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAuthorizedAdmin(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}
