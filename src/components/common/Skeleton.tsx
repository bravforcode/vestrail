import React from 'react';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '16px',
  borderRadius = '4px',
  className = '',
}) => {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
      }}
      aria-hidden="true"
    />
  );
};

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 6,
}) => {
  return (
    <tbody aria-busy="true">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={`sk-row-${rIdx}`}>
          {Array.from({ length: columns }).map((_, cIdx) => (
            <td key={`sk-col-${cIdx}`}>
              <Skeleton width={cIdx === 0 ? '70%' : '50%'} height="18px" />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
};
