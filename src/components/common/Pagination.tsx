import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  // Caps the range end at the rows the viewer can see on this page.
  visibleLimit?: number;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  visibleLimit,
}) => {
  if (totalPages <= 1 && !totalItems) return null;

  const startItem = totalItems && pageSize ? (currentPage - 1) * pageSize + 1 : undefined;
  const pageEnd = totalItems && pageSize ? Math.min(currentPage * pageSize, totalItems) : undefined;
  const endItem =
    startItem && pageEnd && visibleLimit ? Math.min(pageEnd, startItem + visibleLimit - 1) : pageEnd;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) {
        pages.push('…');
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) {
        pages.push('…');
      }
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <nav className="pagination" aria-label="Pagination Navigation">
      <div className="text-muted" style={{ fontSize: 13 }}>
        {startItem && endItem && totalItems ? (
          <span>
            {startItem} – {endItem} of {totalItems}
          </span>
        ) : (
          <span>Page {currentPage} of {Math.max(1, totalPages)}</span>
        )}
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Go to previous page"
        >
          <ChevronLeftIcon size={14} />
        </button>

        {getPageNumbers().map((p, idx) => {
          if (p === '…') {
            return (
              <span key={`ellipsis-${idx}`} className="page-ellipsis" aria-hidden="true">
                …
              </span>
            );
          }
          const pageNum = Number(p);
          const isActive = pageNum === currentPage;
          return (
            <button
              key={pageNum}
              type="button"
              className={`page-btn ${isActive ? 'active' : ''}`}
              onClick={() => onPageChange(pageNum)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`Page ${pageNum}`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          className="page-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Go to next page"
        >
          <ChevronRightIcon size={14} />
        </button>
      </div>
    </nav>
  );
};
