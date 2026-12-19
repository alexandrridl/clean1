import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type {
  AddressRecord,
  AudienceMode,
  OrderRecord,
  OrderStatus,
  UserProfile,
} from '../types';
import { LIMITS } from '../utils/pricing';

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return null;
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      ownerId: String(d.ownerId ?? uid),
      displayName: String(d.displayName ?? ''),
      email: String(d.email ?? ''),
      phone: String(d.phone ?? ''),
      preferredMode: d.preferredMode === 'business' ? 'business' : 'home',
      companyName: String(d.companyName ?? ''),
      inn: String(d.inn ?? ''),
      updatedAt: toDateOrNull(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  uid: string,
  payload: Omit<UserProfile, 'ownerId' | 'updatedAt'>,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const existingSnap = await getDoc(ref);
    const sanitized = {
      ownerId: uid,
      displayName: clampString(payload.displayName, LIMITS.contactNameMax),
      email: clampString(payload.email, 160),
      phone: clampString(payload.phone, LIMITS.phoneMax),
      preferredMode: payload.preferredMode === 'business' ? 'business' : 'home',
      companyName: clampString(payload.companyName, LIMITS.companyNameMax),
      inn: clampString(payload.inn.replace(/\D/g, ''), LIMITS.innMax),
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        displayName: sanitized.displayName,
        phone: sanitized.phone,
        preferredMode: sanitized.preferredMode,
        companyName: sanitized.companyName,
        inn: sanitized.inn,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CreateOrderPayload {
  ownerId: string;
  mode: AudienceMode;
  serviceId: string;
  serviceTitle: string;
  areaSqm: number;
  zonesCount: number;
  frequencyId: string;
  frequencyLabel: string;
  addonIds: string[];
  addonLabels: string[];
  promoCode: string;
  totalPrice: number;
  estimatedHours: number;
  crewSize: number;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  district: string;
  contactName: string;
  phone: string;
  companyName: string;
  inn: string;
  notes: string;
}

export async function createOrder(payload: CreateOrderPayload): Promise<string> {
  const path = 'orders';
  try {
    const docRef = await addDoc(collection(db, path), {
      ownerId: payload.ownerId,
      mode: payload.mode,
      serviceId: clampString(payload.serviceId, 64),
      serviceTitle: clampString(payload.serviceTitle, 120),
      areaSqm: Math.max(25, Math.min(2500, Math.round(payload.areaSqm))),
      zonesCount: Math.max(1, Math.min(20, Math.round(payload.zonesCount))),
      frequencyId: clampString(payload.frequencyId, 40),
      frequencyLabel: clampString(payload.frequencyLabel, 80),
      addonIds: payload.addonIds.slice(0, 10).map((s) => clampString(s, 48)),
      addonLabels: payload.addonLabels.slice(0, 10).map((s) => clampString(s, 100)),
      promoCode: clampString(payload.promoCode.toUpperCase(), LIMITS.promoCodeMax),
      totalPrice: Math.max(0, Math.round(payload.totalPrice)),
      estimatedHours: Math.max(1, Math.min(48, payload.estimatedHours)),
      crewSize: Math.max(1, Math.min(20, Math.round(payload.crewSize))),
      status: 'pending' as OrderStatus,
      scheduledDate: clampString(payload.scheduledDate, 20),
      scheduledTime: clampString(payload.scheduledTime, 32),
      address: clampString(payload.address, LIMITS.addressMax),
      district: clampString(payload.district, LIMITS.districtMax),
      contactName: clampString(payload.contactName, LIMITS.contactNameMax),
      phone: clampString(payload.phone, LIMITS.phoneMax),
      companyName: clampString(payload.companyName, LIMITS.companyNameMax),
      inn: clampString(payload.inn.replace(/\D/g, ''), LIMITS.innMax),
      notes: clampString(payload.notes, LIMITS.notesMax),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled' as OrderStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records: OrderRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? ''),
          mode: d.mode === 'business' ? 'business' : 'home',
          serviceId: String(d.serviceId ?? ''),
          serviceTitle: String(d.serviceTitle ?? ''),
          areaSqm: Number(d.areaSqm ?? 0),
          zonesCount: Number(d.zonesCount ?? 1),
          frequencyId: String(d.frequencyId ?? 'once'),
          frequencyLabel: String(d.frequencyLabel ?? 'Разовая'),
          addonIds: Array.isArray(d.addonIds) ? d.addonIds.map(String) : [],
          addonLabels: Array.isArray(d.addonLabels) ? d.addonLabels.map(String) : [],
          promoCode: String(d.promoCode ?? ''),
          totalPrice: Number(d.totalPrice ?? 0),
          estimatedHours: Number(d.estimatedHours ?? 3),
          crewSize: Number(d.crewSize ?? 1),
          status: (d.status as OrderStatus) ?? 'pending',
          scheduledDate: String(d.scheduledDate ?? ''),
          scheduledTime: String(d.scheduledTime ?? ''),
          address: String(d.address ?? ''),
          district: String(d.district ?? ''),
          contactName: String(d.contactName ?? ''),
          phone: String(d.phone ?? ''),
          companyName: String(d.companyName ?? ''),
          inn: String(d.inn ?? ''),
          notes: String(d.notes ?? ''),
          createdAt: toDateOrNull(d.createdAt),
          updatedAt: toDateOrNull(d.updatedAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeToAddresses(
  uid: string,
  onData: (addresses: AddressRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = `users/${uid}/addresses`;
  const q = query(
    collection(db, 'users', uid, 'addresses'),
    orderBy('createdAt', 'desc'),
    limit(20),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records: AddressRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? uid),
          label: String(d.label ?? ''),
          address: String(d.address ?? ''),
          district: String(d.district ?? ''),
          mode: d.mode === 'business' ? 'business' : 'home',
          defaultAreaSqm: Number(d.defaultAreaSqm ?? 75),
          createdAt: toDateOrNull(d.createdAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createAddress(
  uid: string,
  payload: {
    label: string;
    address: string;
    district: string;
    mode: AudienceMode;
    defaultAreaSqm: number;
  },
): Promise<string> {
  const path = `users/${uid}/addresses`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'addresses'), {
      ownerId: uid,
      label: clampString(payload.label, LIMITS.addressLabelMax),
      address: clampString(payload.address, LIMITS.addressMax),
      district: clampString(payload.district, LIMITS.districtMax),
      mode: payload.mode,
      defaultAreaSqm: Math.max(25, Math.min(2500, Math.round(payload.defaultAreaSqm))),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAddress(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
