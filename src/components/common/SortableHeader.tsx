import React from 'react';

export interface SortableHeaderProps {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  direction: string;
  onSort: () => void;
  className?: string;
}

/**
 * Column header whose sort control is a native button, so it can be reached and
 * activated from the keyboard. aria-sort stays on the <th>.
 */
export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  icon,
  active,
  direction,
  onSort,
  className,
}) => (
  <th
    scope="col"
    className={className ? `${className} sortable` : 'sortable'}
    aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
  >
    <button type="button" className="sort-button" onClick={onSort}>
      {label}
      {icon}
    </button>
  </th>
);
