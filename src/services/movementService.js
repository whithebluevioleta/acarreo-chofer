// FILE: src/services/movementService.js
import {
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { PRICE_LABELS } from '../constants/app';

export function calculateLoadTotal({ type, weightKg, priceUsed }) {
  const numericPrice = Number(priceUsed || 0);

  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    throw new Error('El precio usado debe ser válido.');
  }

  if (type === 'viaje') {
    return Number(numericPrice.toFixed(2));
  }

  const numericWeightKg = Number(weightKg || 0);

  if (Number.isNaN(numericWeightKg) || numericWeightKg < 0) {
    throw new Error('Las toneladas deben ser válidas.');
  }

  const tons = numericWeightKg / 1000;
  return Number((tons * numericPrice).toFixed(2));
}

export function buildMovementPreview({
  currentBalance,
  type,
  weightKg,
  priceUsed,
  depositAmount,
}) {
  const startingBalance = Number(currentBalance || 0);
  const numericDeposit = Number(depositAmount || 0);

  if (Number.isNaN(numericDeposit) || numericDeposit < 0) {
    throw new Error('El depósito no es válido.');
  }

  let chargeAmount = 0;
  let typeLabel = '-';

  if (type === 'viaje') {
    const numericPrice = Number(priceUsed || 0);

    if (!Number.isNaN(numericPrice) && numericPrice > 0) {
      chargeAmount = calculateLoadTotal({
        type,
        weightKg: 0,
        priceUsed: numericPrice,
      });
      typeLabel = PRICE_LABELS.viaje;
    }
  } else {
    const numericWeightKg = Number(weightKg || 0);
    const numericPrice = Number(priceUsed || 0);

    if (
      !Number.isNaN(numericWeightKg) &&
      numericWeightKg > 0 &&
      !Number.isNaN(numericPrice) &&
      numericPrice >= 0
    ) {
      chargeAmount = calculateLoadTotal({
        type,
        weightKg: numericWeightKg,
        priceUsed: numericPrice,
      });
      const tons = (numericWeightKg / 1000).toFixed(3);
      typeLabel = `${PRICE_LABELS[type] || type}, ${tons} tons`;
    }
  }

  const endingBalance = Number(
    (startingBalance + numericDeposit - chargeAmount).toFixed(2)
  );

  return {
    startingBalance,
    depositAmount: numericDeposit,
    chargeAmount,
    endingBalance,
    typeLabel,
  };
}

export async function createDriverMovement({
  groupId,
  carId,
  currentBalance,
  type,
  weightKg,
  priceUsed,
  depositAmount,
}) {
  if (!groupId) {
    throw new Error('groupId es obligatorio.');
  }

  if (!carId) {
    throw new Error('carId es obligatorio.');
  }

  const allowedTypes = ['seco', 'humedo', 'banda', 'viaje'];

  if (!allowedTypes.includes(type)) {
    throw new Error('Tipo de abono no válido.');
  }

  const numericWeightKg = Number(weightKg || 0);
  const numericPriceUsed = Number(priceUsed || 0);
  const preview = buildMovementPreview({
    currentBalance,
    type,
    weightKg: numericWeightKg,
    priceUsed: numericPriceUsed,
    depositAmount,
  });

  const hasLoad =
    type === 'viaje'
      ? preview.chargeAmount > 0
      : numericWeightKg > 0 && preview.chargeAmount > 0;

  const hasDeposit = preview.depositAmount > 0;

  if (!hasLoad && !hasDeposit) {
    throw new Error('Debes registrar una carga, un depósito o ambos.');
  }

  const batch = writeBatch(db);

  if (hasLoad) {
    const loadRef = doc(collection(db, 'loads'));
    batch.set(loadRef, {
      groupId,
      carId,
      type,
      weightKg: type === 'viaje' ? 0 : numericWeightKg,
      priceUsed: numericPriceUsed,
      total: preview.chargeAmount,
      createdBy: 'chofer',
      createdAt: serverTimestamp(),
    });
  }

  if (hasDeposit) {
    const depositRef = doc(collection(db, 'deposits'));
    batch.set(depositRef, {
      groupId,
      carId,
      amount: preview.depositAmount,
      createdBy: 'chofer',
      createdAt: serverTimestamp(),
    });
  }

  const movementRef = doc(collection(db, 'movements'));
  batch.set(movementRef, {
    groupId,
    carId,
    type,
    typeLabel: preview.typeLabel,
    weightKg: type === 'viaje' ? 0 : numericWeightKg,
    priceUsed: numericPriceUsed,
    chargeAmount: preview.chargeAmount,
    depositAmount: preview.depositAmount,
    startingBalance: preview.startingBalance,
    endingBalance: preview.endingBalance,
    createdBy: 'chofer',
    createdAt: serverTimestamp(),
  });

  const carRef = doc(db, 'cars', carId);
  batch.update(carRef, {
    balance: preview.endingBalance,
  });

  await batch.commit();

  return preview;
}