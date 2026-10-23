import React from 'react';

export interface DropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { label: string; value: string | number }[];
}

export const Dropdown: React.FC<DropdownProps> = ({
  label,
  options,
  className = '',
  id,
  ...props
}) => {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {label && (
        <label htmlFor={id} style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <select id={id} className={`dropdown-select ${className}`} {...props}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};
