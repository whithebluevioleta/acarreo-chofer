// FILE: src/services/carService.js
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db } from '../config/firebase';

function normalizePlates(value = '') {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}

function normalizeCar(snapshotDoc) {
  return {
    id: snapshotDoc.id,
    ...snapshotDoc.data(),
  };
}

export async function getCarByPlatesAndPin(plates, pin) {
  const normalizedPlates = normalizePlates(plates);
  const cleanPin = String(pin || '').trim();

  if (!normalizedPlates) {
    throw new Error('Las placas son obligatorias.');
  }

  if (!/^\d{6}$/.test(cleanPin)) {
    throw new Error('El PIN debe tener 6 dígitos.');
  }

  const ref = collection(db, 'cars');
  const q = query(
    ref,
    where('plates', '==', normalizedPlates),
    where('pin', '==', cleanPin),
    where('active', '==', true)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error('Placas o PIN incorrectos.');
  }

  return normalizeCar(snapshot.docs[0]);
}

export function subscribeToCar(carId, callback, onError) {
  const ref = doc(db, 'cars', carId);

  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback(null);
        return;
      }

      callback(normalizeCar(snapshot));
    },
    onError
  );
}

export async function getCarById(carId) {
  if (!carId) {
    throw new Error('carId es obligatorio.');
  }

  const ref = doc(db, 'cars', carId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    throw new Error('El carro no existe.');
  }

  return normalizeCar(snapshot);
}
