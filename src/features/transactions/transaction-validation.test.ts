import { describe, expect, it } from 'vitest';
import {
  isBoolean,
  isFiniteNumber,
  isMoneyInCents,
  isNonEmptyString,
  isOptionalString,
  isThemeColor,
  isValidBudget,
  isValidDateString,
  isValidEntity,
  isValidObject,
  isValidPot,
  isValidTransaction,
} from './transaction-validation';

describe('field validators', () => {
  it.each([0, 1, -1, 7550, Number.MAX_SAFE_INTEGER])(
    'accepts %s as money in cents',
    (value) => {
      expect(isMoneyInCents(value)).toBe(true);
    },
  );

  it.each([1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '100', null])(
    'rejects %s as money in cents',
    (value) => {
      expect(isMoneyInCents(value)).toBe(false);
    },
  );

  it.each([0, -1.5, 75.5])('accepts %s as a finite number', (value) => {
    expect(isFiniteNumber(value)).toBe(true);
  });

  it.each([NaN, Infinity, -Infinity, '12', null])(
    'rejects %s as a finite number',
    (value) => {
      expect(isFiniteNumber(value)).toBe(false);
    },
  );

  it.each([
    '2024-08-19T14:23:11Z',
    '2024-08-19T14:23:11.000Z',
    '2024-08-19T14:23:11.123Z',
    '2024-02-29T00:00:00Z',
  ])('accepts the date %s', (value) => {
    expect(isValidDateString(value)).toBe(true);
  });

  it.each([
    '2024-02-30T00:00:00Z',
    '2023-02-29T00:00:00Z',
    '2024-08-19',
    '2024-08-19T14:23:11+02:00',
    'not a date',
    '',
    null,
  ])('rejects the date %s', (value) => {
    expect(isValidDateString(value)).toBe(false);
  });

  it.each(['Emma', '  Emma  '])('accepts the string %s', (value) => {
    expect(isNonEmptyString(value)).toBe(true);
  });

  it.each(['', '   ', null, 42])('rejects the string %s', (value) => {
    expect(isNonEmptyString(value)).toBe(false);
  });

  it.each([true, false])('accepts the boolean %s', (value) => {
    expect(isBoolean(value)).toBe(true);
  });

  it.each([0, 1, 'true', undefined, null])(
    'rejects %s as a boolean',
    (value) => {
      expect(isBoolean(value)).toBe(false);
    },
  );

  it.each([undefined, 'avatar.jpg'])(
    'accepts the optional string %s',
    (value) => {
      expect(isOptionalString(value)).toBe(true);
    },
  );

  it.each(['', '  ', null, false, 0])(
    'rejects the optional string %s',
    (value) => {
      expect(isOptionalString(value)).toBe(false);
    },
  );

  it.each(['#277C78', '#abcdef', '#ABCDEF'])(
    'accepts the theme color %s',
    (value) => {
      expect(isThemeColor(value)).toBe(true);
    },
  );

  it.each(['277C78', '#FFF', '#GGGGGG', '#12345678', '', null])(
    'rejects the theme color %s',
    (value) => {
      expect(isThemeColor(value)).toBe(false);
    },
  );
});

describe('object and entity validators', () => {
  it('accepts a non-null object', () => {
    expect(isValidObject({})).toBe(true);
  });

  it.each([null, undefined, [], 'object', 42])(
    'rejects %s as an object',
    (value) => {
      expect(isValidObject(value)).toBe(false);
    },
  );

  it.each([
    { id: 'entity-1' },
    { id: 'entity-1', demo: true },
    { id: 'entity-1', demo: false },
  ])('accepts a valid entity', (value) => {
    expect(isValidEntity(value)).toBe(true);
  });

  it.each([
    null,
    {},
    { id: '' },
    { id: '   ' },
    { id: 123 },
    { id: 'entity-1', demo: 'true' },
  ])('rejects an invalid entity', (value) => {
    expect(isValidEntity(value)).toBe(false);
  });
});

describe('domain validators', () => {
  const transaction = {
    id: 'transaction-1',
    demo: true,
    avatar: 'avatar.jpg',
    name: 'Emma',
    category: 'General',
    date: '2024-08-19T14:23:11Z',
    amount: -7550,
    recurring: false,
  };

  const budget = {
    id: 'budget-1',
    category: 'Groceries',
    maximum: 50000,
    theme: '#277C78',
  };

  const pot = {
    id: 'pot-1',
    name: 'Savings',
    target: 100000,
    total: 25000,
    theme: '#277C78',
  };

  it('accepts a valid transaction, including one without an avatar', () => {
    expect(isValidTransaction(transaction)).toBe(true);
    expect(isValidTransaction({ ...transaction, avatar: undefined })).toBe(
      true,
    );
  });

  it.each([
    { ...transaction, id: '' },
    { ...transaction, demo: 'yes' },
    { ...transaction, avatar: null },
    { ...transaction, name: ' ' },
    { ...transaction, category: '' },
    { ...transaction, date: '2024-02-30T00:00:00Z' },
    { ...transaction, amount: 75.5 },
    { ...transaction, recurring: 'false' },
    null,
  ])('rejects an invalid transaction', (value) => {
    expect(isValidTransaction(value)).toBe(false);
  });

  it('accepts a valid budget', () => {
    expect(isValidBudget(budget)).toBe(true);
  });

  it.each([
    { ...budget, id: '' },
    { ...budget, category: '' },
    { ...budget, maximum: 12.5 },
    { ...budget, theme: 'green' },
    null,
  ])('rejects an invalid budget', (value) => {
    expect(isValidBudget(value)).toBe(false);
  });

  it('accepts a valid pot', () => {
    expect(isValidPot(pot)).toBe(true);
  });

  it.each([
    { ...pot, id: '' },
    { ...pot, name: '' },
    { ...pot, target: 12.5 },
    { ...pot, total: NaN },
    { ...pot, theme: '#FFF' },
    null,
  ])('rejects an invalid pot', (value) => {
    expect(isValidPot(value)).toBe(false);
  });
});
