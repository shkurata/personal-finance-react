import type { CSSProperties, ReactNode } from 'react';
import styles from './ResponsiveSelect.module.css';

export type ResponsiveSelectProps = {
  label: string;
  id: string;
  icon: string;
  width: CSSProperties['width'];
  onChange: (value: string) => void;
  value: string;
  children: ReactNode;
};

export function ResponsiveSelect({
  label,
  id,
  icon,
  width,
  onChange,
  value,
  children,
}: ResponsiveSelectProps): ReactNode {
  return (
    <div
      className={styles['select-wrapper']}
      style={{ '--select-width': width } as CSSProperties}
    >
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>

      <div className={styles['select-control']}>
        <img className={styles.icon} src={icon} alt="" />
        <select
          id={id}
          className={styles.select}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {children}
        </select>
      </div>
    </div>
  );
}
