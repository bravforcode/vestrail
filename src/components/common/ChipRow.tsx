import React, { useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

export interface ChipRowProps {
  chips: readonly string[];
  selected: string;
  onSelect: (category: string) => void;
  ariaLabel?: string;
}

export const ChipRow: React.FC<ChipRowProps> = ({
  chips,
  selected,
  onSelect,
  ariaLabel = 'Categories',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const offset = direction === 'left' ? -200 : 200;
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div className="chip-row-container" role="region" aria-label={ariaLabel}>
      <button
        type="button"
        className="btn btn-icon btn-secondary btn-sm"
        onClick={() => scroll('left')}
        aria-label="Scroll categories left"
      >
        <ChevronLeftIcon size={14} />
      </button>

      <div className="chip-row" ref={scrollRef}>
        {chips.map((chip) => {
          const isActive = chip.toLowerCase() === selected.toLowerCase();
          return (
            <button
              key={chip}
              type="button"
              className={`chip ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelect(chip)}
            >
              {chip}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="btn btn-icon btn-secondary btn-sm"
        onClick={() => scroll('right')}
        aria-label="Scroll categories right"
      >
        <ChevronRightIcon size={14} />
      </button>
    </div>
  );
};
