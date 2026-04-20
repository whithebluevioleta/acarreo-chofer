// FILE: src/services/priceService.js
import {
    collection,
    getDocs,
    query,
    where,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export async function getActiveGroupPrices(groupId) {
  if (!groupId) {
    throw new Error('groupId es obligatorio.');
  }

  const ref = collection(db, 'prices');
  const q = query(
    ref,
    where('groupId', '==', groupId),
    where('active', '==', true)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}