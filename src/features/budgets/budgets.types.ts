import type { BaseEntity, Money } from '../../shared/types/base-entity';

export interface Budget extends BaseEntity {
  category: string;
  maximum: Money;
  theme: string;
}
