import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Family } from '../types';

const COLLECTION = 'families';

export async function getFamilies(): Promise<Family[]> {
  const q = query(collection(db, COLLECTION), orderBy('order'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Family));
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

export async function addFamily(data: Omit<Family, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), stripUndefined(data));
  return ref.id;
}

export async function updateFamily(id: string, data: Partial<Omit<Family, 'id'>>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), stripUndefined(data));
}

export async function deleteFamily(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
