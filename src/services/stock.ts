import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  doc,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { StockEntry } from '../types';

const COLLECTION = 'stock_entries';

function toStockEntry(id: string, data: Record<string, unknown>): StockEntry {
  return {
    id,
    foodId: data.foodId as string,
    addedAt: (data.addedAt as Timestamp).toDate(),
    initialQuantity: data.initialQuantity as number,
    remainingQuantity: data.remainingQuantity as number,
    note: data.note as string | undefined,
  };
}

export async function getStockEntries(): Promise<StockEntry[]> {
  const q = query(collection(db, COLLECTION), orderBy('addedAt', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toStockEntry(d.id, d.data()));
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

export async function addStockEntry(data: Omit<StockEntry, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), stripUndefined({
    ...data,
    addedAt: Timestamp.fromDate(data.addedAt),
  }));
  return ref.id;
}

export async function updateStockEntry(
  id: string,
  data: Partial<Omit<StockEntry, 'id'>>
): Promise<void> {
  const payload: Record<string, unknown> = { ...data };
  if (data.addedAt) {
    payload.addedAt = Timestamp.fromDate(data.addedAt);
  }
  await updateDoc(doc(db, COLLECTION, id), payload);
}

export async function deleteStockEntry(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

/**
 * Remplace tout le stock par un nouvel inventaire.
 * Supprime toutes les entrées existantes et crée les nouvelles.
 */
export async function replaceAllStock(
  entries: Omit<StockEntry, 'id'>[]
): Promise<void> {
  const batch = writeBatch(db);

  // Supprimer les anciens
  const snap = await getDocs(collection(db, COLLECTION));
  snap.docs.forEach((d) => batch.delete(d.ref));

  // Ajouter les nouveaux (batch limité à 500 ops — on découpe si besoin)
  for (const entry of entries) {
    const ref = doc(collection(db, COLLECTION));
    batch.set(ref, {
      ...entry,
      addedAt: Timestamp.fromDate(entry.addedAt),
    });
  }

  await batch.commit();
}
