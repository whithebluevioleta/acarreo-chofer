// FILE: src/utils/tons.js
export function digitsToTonsInput(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 9);

  if (!digits) {
    return '';
  }

  const padded = digits.padStart(4, '0');
  const integerPart = padded.slice(0, -3).replace(/^0+(?=\d)/, '') || '0';
  const decimalPart = padded.slice(-3);

  return `${integerPart}.${decimalPart}`;
}

export function tonsInputToKg(value) {
  if (!value) {
    return 0;
  }

  const numeric = Number(value);

  if (Number.isNaN(numeric)) {
    return NaN;
  }

  return Math.round(numeric * 1000);
}

export function kgToTonsText(weightKg) {
  const tons = Number(weightKg || 0) / 1000;
  return `${tons.toFixed(3)} tons`;
}
