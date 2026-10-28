import type { BaseEntity, Money } from '../../shared/types/base-entity';

export interface Pot extends BaseEntity {
  name: string;
  target: Money;
  total: Money;
  theme: string;
}
