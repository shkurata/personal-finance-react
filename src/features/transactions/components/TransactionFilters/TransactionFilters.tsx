import styles from './TransactionFilters.module.css';

export function TransactionFilters({ categories }: { categories: string[] }) {
  return (
    <div className={styles.filters}>
      <input
        type="text"
        className={styles.search}
        aria-label="Search transaction"
        placeholder="Search transaction"
      />

      <div className={styles['select-filters']}>
        <label htmlFor="sort-by">
          Sort by
          <select name="Sort by" id="sort-by" className={styles['sort-by']}>
            <option value="date-desc">Latest</option>
            <option value="date-asc">Oldest</option>
            <option value="name-asc">A to Z</option>
            <option value="name-desc">Z to A</option>
            <option value="amount-desc">Highest</option>
            <option value="amount-asc">Lowest</option>
          </select>
        </label>

        <label htmlFor="category">
          Category
          <select name="category" id="category" className={styles.category}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
