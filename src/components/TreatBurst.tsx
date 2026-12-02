import React, { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Heart } from 'lucide-react';
import { PawPrint } from './PawPrint';

const PIECE_COUNT = 56;

// Spreads values evenly without visible patterns.
const scatter = (index: number, step: number) => (index * step) % 1;

const PIECES = Array.from({ length: PIECE_COUNT }, (_, index) => {
  const size = 0.8 + scatter(index, 0.414) * 0.7;

  return {
    Icon: index % 8 === 0 ? Heart : index % 8 === 4 ? PawPrint : null,
    style: {
      '--burst-delay': `${Math.round(scatter(index, 0.733) * 250)}ms`,
      '--burst-fall': `${Math.round(20 + scatter(index, 0.271) * 35)}vh`,
      '--burst-rise': `${Math.round(-12 - scatter(index, 0.571) * 48)}vh`,
      '--burst-size': size.toFixed(2),
      '--burst-to-x': `${Math.round(2 + scatter(index, 0.618) * 96)}vw`,
      '--burst-turn': `${Math.round(scatter(index, 0.869) * 720 - 360)}deg`,
    } as React.CSSProperties,
  };
});

export const TreatBurst: React.FC = () => {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  // Pieces start at the rating, then spread across the whole screen.
  useLayoutEffect(() => {
    const anchor = anchorRef.current?.getBoundingClientRect();
    const layer = layerRef.current;
    if (!anchor || !layer) return;

    layer.style.setProperty('--burst-from-x', `${Math.round(anchor.left)}px`);
    layer.style.setProperty('--burst-from-y', `${Math.round(anchor.top)}px`);
  }, []);

  return (
    <span ref={anchorRef} className="treat-burst-anchor" aria-hidden="true">
      {createPortal(
        <div ref={layerRef} className="treat-burst" aria-hidden="true">
          {PIECES.map(({ Icon, style }, index) => (
            <span key={index} className="treat-burst-piece" style={style}>
              {Icon ? (
                <Icon size={18} fill="currentColor" />
              ) : (
                <span className="treat-burst-paper" />
              )}
            </span>
          ))}
        </div>,
        document.body,
      )}
    </span>
  );
};
