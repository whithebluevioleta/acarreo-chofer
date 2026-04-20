// FILE: src/services/loadService.js
import {
    addDoc,
    collection,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export function calculateLoadTotal({ type, weightKg, priceUsed }) {
  const numericPrice = Number(priceUsed || 0);

  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    throw new Error('El precio usado debe ser válido.');
  }

  if (type === 'viaje') {
    return Number(numericPrice.toFixed(2));
  }

  const numericWeightKg = Number(weightKg || 0);

  if (Number.isNaN(numericWeightKg) || numericWeightKg <= 0) {
    throw new Error('El peso debe ser mayor a 0.');
  }

  const tons = numericWeightKg / 1000;
  return Number((tons * numericPrice).toFixed(2));
}

export async function createDriverLoad({
  groupId,
  carId,
  type,
  weightKg,
  priceUsed,
}) {
  const allowedTypes = ['seco', 'humedo', 'banda', 'viaje'];

  if (!groupId) {
    throw new Error('groupId es obligatorio.');
  }

  if (!carId) {
    throw new Error('carId es obligatorio.');
  }

  if (!allowedTypes.includes(type)) {
    throw new Error('Tipo de abono no válido.');
  }

  const numericPrice = Number(priceUsed || 0);

  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    throw new Error('El precio no es válido.');
  }

  let numericWeightKg = 0;

  if (type !== 'viaje') {
    numericWeightKg = Number(weightKg);

    if (Number.isNaN(numericWeightKg) || numericWeightKg <= 0) {
      throw new Error('Las toneladas deben ser mayores a 0.');
    }
  }

  const total = calculateLoadTotal({
    type,
    weightKg: numericWeightKg,
    priceUsed: numericPrice,
  });

  const ref = collection(db, 'loads');

  await addDoc(ref, {
    groupId,
    carId,
    type,
    weightKg: type === 'viaje' ? 0 : numericWeightKg,
    priceUsed: numericPrice,
    total,
    createdBy: 'chofer',
    createdAt: serverTimestamp(),
  });
}

