import { ResponsiveSelect } from './ResponsiveSelect/ResponsiveSelect';
import styles from './TransactionFilters.module.css';

export function TransactionFilters({ categories }: { categories: string[] }) {
  const handleSortChange = (value: string) => {
    console.log(value);
  };

  const handleCategoryChange = (value: string) => {
    console.log(value);
  };

  return (
    <div className={styles.filters}>
      <input
        type="text"
        className={styles.search}
        aria-label="Search transaction"
        placeholder="Search transaction"
      />

      <div className={styles['select-filters']}>
        <ResponsiveSelect
          label="Sort by"
          id="sort-by"
          width="6rem"
          icon="/assets/images/icon-sort-mobile.svg"
          onChange={handleSortChange}
        >
          <option value="date-desc">Latest</option>
          <option value="date-asc">Oldest</option>
          <option value="name-asc">A to Z</option>
          <option value="name-desc">Z to A</option>
          <option value="amount-desc">Highest</option>
          <option value="amount-asc">Lowest</option>
        </ResponsiveSelect>

        <ResponsiveSelect
          label="Category"
          id="category"
          width="9rem"
          icon="/assets/images/icon-filter-mobile.svg"
          onChange={handleCategoryChange}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </ResponsiveSelect>
      </div>
    </div>
  );
}
