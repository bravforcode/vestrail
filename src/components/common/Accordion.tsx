import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from './Icons';

export interface AccordionItemData {
  question: string;
  answer: string;
}

export interface AccordionProps {
  items: AccordionItemData[];
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({ items, className = '' }) => {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggle = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className={`accordion ${className}`}>
      {items.map((item, idx) => {
        const isOpen = openIndices.includes(idx);
        const headingId = `acc-heading-${idx}`;
        const panelId = `acc-panel-${idx}`;

        return (
          <div key={idx} className="accordion-item">
            <h3>
              <button
                type="button"
                id={headingId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="accordion-trigger"
                onClick={() => toggle(idx)}
              >
                <span>{item.question}</span>
                {isOpen ? <ChevronUpIcon size={16} /> : <ChevronDownIcon size={16} />}
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={headingId}
                className="accordion-content"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
