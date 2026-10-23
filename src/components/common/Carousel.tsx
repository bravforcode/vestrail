import React, { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

export interface CarouselSlide {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface CarouselProps {
  slides: CarouselSlide[];
  className?: string;
}

export const Carousel: React.FC<CarouselProps> = ({ slides, className = '' }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const prev = () => {
    setCurrentSlide((prevIdx) => (prevIdx > 0 ? prevIdx - 1 : slides.length - 1));
  };

  const next = () => {
    setCurrentSlide((prevIdx) => (prevIdx < slides.length - 1 ? prevIdx + 1 : 0));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      prev();
    } else if (e.key === 'ArrowRight') {
      next();
    }
  };

  if (!slides.length) return null;

  return (
    <div
      className={`carousel ${className}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="region"
      aria-roledescription="carousel"
      aria-label="Token Unlocks Carousel"
    >
      <div className="carousel-slide" aria-live="polite">
        {slides[currentSlide].content}
      </div>

      <div className="carousel-nav">
        <button
          type="button"
          className="btn btn-icon btn-secondary btn-sm"
          onClick={prev}
          aria-label="Previous slide"
        >
          <ChevronLeftIcon size={16} />
        </button>

        <div className="carousel-dots" role="tablist" aria-label="Slide Selection">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === currentSlide}
              aria-label={`Slide ${idx + 1}: ${slide.title}`}
              className={`carousel-dot ${idx === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          className="btn btn-icon btn-secondary btn-sm"
          onClick={next}
          aria-label="Next slide"
        >
          <ChevronRightIcon size={16} />
        </button>
      </div>
    </div>
  );
};
