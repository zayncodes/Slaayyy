import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { Outfit, ClothingItem, SpendingEntry } from '../types';
import { v4 as uuidv4 } from 'uuid';

const OUTFITS_COLLECTION = 'outfits';
const ITEMS_COLLECTION = 'clothing_items';
const SPENDING_COLLECTION = 'spending';

// Upload image to Firebase Storage
export async function uploadImage(
  uri: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const filename = `outfits/${uuidv4()}.jpg`;
  const storageRef = ref(storage, filename);

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, blob);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      (error) => reject(error),
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadURL);
      },
    );
  });
}

// Save outfit to Firestore
export async function saveOutfit(
  outfit: Omit<Outfit, 'id'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, OUTFITS_COLLECTION), {
    ...outfit,
    createdAt: Timestamp.fromDate(outfit.createdAt),
  });
  return docRef.id;
}

// Get all outfits
export async function getOutfits(): Promise<Outfit[]> {
  const q = query(
    collection(db, OUTFITS_COLLECTION),
    orderBy('createdAt', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: (d.data().createdAt as Timestamp).toDate(),
  })) as Outfit[];
}

// Get outfits for a specific date (On This Day)
export async function getOutfitsOnThisDay(
  month: number,
  day: number,
): Promise<Outfit[]> {
  const allOutfits = await getOutfits();
  return allOutfits.filter((outfit) => {
    const d = new Date(outfit.createdAt);
    return d.getMonth() === month && d.getDate() === day;
  });
}

// Get outfits for a date range
export async function getOutfitsByDateRange(
  start: Date,
  end: Date,
): Promise<Outfit[]> {
  const q = query(
    collection(db, OUTFITS_COLLECTION),
    where('createdAt', '>=', Timestamp.fromDate(start)),
    where('createdAt', '<=', Timestamp.fromDate(end)),
    orderBy('createdAt', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: (d.data().createdAt as Timestamp).toDate(),
  })) as Outfit[];
}

// Delete outfit
export async function deleteOutfit(id: string): Promise<void> {
  await deleteDoc(doc(db, OUTFITS_COLLECTION, id));
}

// Clothing Items
export async function saveClothingItem(
  item: Omit<ClothingItem, 'id'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, ITEMS_COLLECTION), item);
  return docRef.id;
}

export async function getClothingItems(): Promise<ClothingItem[]> {
  const snapshot = await getDocs(collection(db, ITEMS_COLLECTION));
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as ClothingItem[];
}

export async function updateClothingItem(
  id: string,
  data: Partial<ClothingItem>,
): Promise<void> {
  await updateDoc(doc(db, ITEMS_COLLECTION, id), data);
}

export async function deleteClothingItem(id: string): Promise<void> {
  await deleteDoc(doc(db, ITEMS_COLLECTION, id));
}

// Spending
export async function addSpendingEntry(
  entry: Omit<SpendingEntry, 'id'>,
): Promise<string> {
  const docRef = await addDoc(collection(db, SPENDING_COLLECTION), {
    ...entry,
    date: Timestamp.fromDate(entry.date),
  });
  return docRef.id;
}

export async function getSpendingEntries(): Promise<SpendingEntry[]> {
  const q = query(
    collection(db, SPENDING_COLLECTION),
    orderBy('date', 'desc'),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    date: (d.data().date as Timestamp).toDate(),
  })) as SpendingEntry[];
}
