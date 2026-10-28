import {
  isFiniteNumber,
  isValidBudget,
  isValidDateString,
  isValidPot,
  isValidTransaction,
} from '../../features/transactions/transaction-validation';
import { budgets, pots, transactions } from '../data/data.json';
import { convertEurosToCents } from '../money/money';

export function prepareTransactions() {
  return transactions.map((transaction, index) => {
    if (!isValidDateString(transaction.date)) {
      throw new Error(`Invalid date in transaction at index ${index}`);
    }

    if (!isFiniteNumber(transaction.amount)) {
      throw new Error(`Invalid amount in transaction at index ${index}`);
    }

    const normalized = {
      ...transaction,
      id: crypto.randomUUID(),
      amount: convertEurosToCents(transaction.amount),
      date: new Date(transaction.date).toISOString(),
      demo: true,
    };

    if (!isValidTransaction(normalized)) {
      throw new Error(`Invalid transaction at index ${index}`);
    }

    return normalized;
  });
}

export function prepareBudgets() {
  return budgets.map((budget, index) => {
    if (!isFiniteNumber(budget.maximum)) {
      throw new Error(`Invalid amount in budget at index ${index}`);
    }

    const normalized = {
      ...budget,
      id: crypto.randomUUID(),
      maximum: convertEurosToCents(budget.maximum),
      demo: true,
    };

    if (!isValidBudget(normalized)) {
      throw new Error(`Invalid budget at index ${index}`);
    }

    return normalized;
  });
}

export function preparePots() {
  return pots.map((pot, index) => {
    if (!isFiniteNumber(pot.target) || !isFiniteNumber(pot.total)) {
      throw new Error(`Invalid amount in pot at index ${index}`);
    }

    const normalized = {
      ...pot,
      id: crypto.randomUUID(),
      target: convertEurosToCents(pot.target),
      total: convertEurosToCents(pot.total),
      demo: true,
    };

    if (!isValidPot(normalized)) {
      throw new Error(`Invalid pot at index ${index}`);
    }

    return normalized;
  });
}
