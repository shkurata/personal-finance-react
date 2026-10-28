export interface BaseEntity {
  id: string;
  demo?: boolean;
}

/** Monetary values are stored as integer cents. */
export type Money = number;
