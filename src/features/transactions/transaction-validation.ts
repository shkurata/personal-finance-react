import type { BaseEntity } from '../../shared/types/base-entity';
import type { Budget } from '../budgets/budgets.types';
import type { Pot } from '../pots/pots.types';
import type { Transaction } from './transaction.types';

export function isMoneyInCents(value: unknown): boolean {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

export function isFiniteNumber(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string') return false;

  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) {
    return false;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const normalizedInput = value.includes('.')
    ? value
    : value.replace('Z', '.000Z');
  return date.toISOString() === normalizedInput;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isBoolean(value: unknown): boolean {
  return typeof value === 'boolean';
}

export function isOptionalString(value: unknown): boolean {
  return value === undefined || isNonEmptyString(value);
}

export function isThemeColor(value: unknown): value is string {
  return isNonEmptyString(value) && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function isValidObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidEntity(
  value: unknown,
): value is BaseEntity & Record<string, unknown> {
  if (!isValidObject(value)) {
    return false;
  }

  const { id, demo } = value;

  return isNonEmptyString(id) && (demo === undefined || isBoolean(demo));
}

export function isValidTransaction(value: unknown): value is Transaction {
  if (!isValidEntity(value)) {
    return false;
  }

  const { avatar, name, category, date, amount, recurring } = value;

  return (
    isOptionalString(avatar) &&
    isNonEmptyString(name) &&
    isNonEmptyString(category) &&
    isValidDateString(date) &&
    isMoneyInCents(amount) &&
    isBoolean(recurring)
  );
}

export function isValidBudget(value: unknown): value is Budget {
  if (!isValidEntity(value)) {
    return false;
  }

  const { category, maximum, theme } = value;

  return (
    isNonEmptyString(category) && isMoneyInCents(maximum) && isThemeColor(theme)
  );
}

export function isValidPot(value: unknown): value is Pot {
  if (!isValidEntity(value)) {
    return false;
  }

  const { name, target, total, theme } = value;

  return (
    isNonEmptyString(name) &&
    isMoneyInCents(target) &&
    isMoneyInCents(total) &&
    isThemeColor(theme)
  );
}
