// FILE: src/services/historyService.js
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';

function normalizeMovement(snapshotDoc) {
  return {
    id: snapshotDoc.id,
    ...snapshotDoc.data(),
  };
}

export async function getDriverHistoryRows(car) {
  if (!car?.id) {
    throw new Error('El carro es obligatorio.');
  }

  const ref = collection(db, 'movements');
  const q = query(ref, where('carId', '==', car.id), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map(normalizeMovement);
}