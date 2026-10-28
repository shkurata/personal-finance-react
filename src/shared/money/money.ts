export const isValidEuroInput = (value: string): boolean => {
  return /^-?\d+(?:\.\d{1,2})?$/.test(value);
};

export const convertEurosToCents = (euros: number): number => {
  if (!Number.isFinite(euros)) {
    throw new Error(`Amount must be finite: ${euros}`);
  }

  const decimalPart = euros.toString().split('.')[1];

  if (decimalPart && decimalPart.length > 2) {
    throw new Error('Amount must have at most two decimal places');
  }

  const cents = Math.round(euros * 100);

  if (!Number.isSafeInteger(cents)) {
    throw new Error(`Amount cannot be represented safely: ${euros}`);
  }

  return cents;
};
