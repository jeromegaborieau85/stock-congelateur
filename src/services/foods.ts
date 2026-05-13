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
import type { Food } from '../types';

const COLLECTION = 'foods';

export async function getFoods(): Promise<Food[]> {
  const q = query(collection(db, COLLECTION), orderBy('name'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Food));
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

export async function addFood(data: Omit<Food, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), stripUndefined(data));
  return ref.id;
}

export async function updateFood(id: string, data: Partial<Omit<Food, 'id'>>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), stripUndefined(data));
}

export async function deleteFood(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
