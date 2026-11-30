export const categories = [
  'Entertainment',
  'Bills',
  'Groceries',
  'Dining Out',
  'Transportation',
  'Personal Care',
  'Education',
  'Lifestyle',
  'Shopping',
  'General',
] as const;

export const sortOptions = [
  'date-desc',
  'date-asc',
  'name-asc',
  'name-desc',
  'amount-desc',
  'amount-asc',
] as const;
export type SortOption = (typeof sortOptions)[number];
