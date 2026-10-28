export const convertEurosToCents = (euros: number): number => {
  if (!Number.isFinite(euros)) {
    throw new Error(`Amount must be finite: ${euros}`);
  }

  const cents = Math.round(euros * 100);

  if (!Number.isSafeInteger(cents)) {
    throw new Error(`Amount cannot be represented safely: ${euros}`);
  }

  return cents;
};
