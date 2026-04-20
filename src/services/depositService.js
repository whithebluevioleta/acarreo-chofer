// FILE: src/services/depositService.js
import {
    addDoc,
    collection,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export async function createDriverDeposit({ groupId, carId, amount }) {
  const numericAmount = Number(amount);

  if (!groupId) {
    throw new Error('groupId es obligatorio.');
  }

  if (!carId) {
    throw new Error('carId es obligatorio.');
  }

  if (Number.isNaN(numericAmount) || numericAmount <= 0) {
    throw new Error('El depósito debe ser mayor a 0.');
  }

  const ref = collection(db, 'deposits');

  await addDoc(ref, {
    groupId,
    carId,
    amount: numericAmount,
    createdBy: 'chofer',
    createdAt: serverTimestamp(),
  });
}

