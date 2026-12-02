import React from 'react';
import { Heart } from 'lucide-react';
import { PawPrint } from './PawPrint';

const PIECE_COUNT = 48;

// Spreads values evenly without visible patterns.
const scatter = (index: number, step: number) => (index * step) % 1;

const PIECES = Array.from({ length: PIECE_COUNT }, (_, index) => ({
  Icon: index % 8 === 0 ? Heart : index % 8 === 4 ? PawPrint : null,
  size: Math.round(10 + scatter(index, 0.414) * 6),
  style: {
    '--confetti-delay': `${Math.round(scatter(index, 0.733) * 600)}ms`,
    '--confetti-duration': `${Math.round(2100 + scatter(index, 0.271) * 700)}ms`,
    '--confetti-left': `${Math.round(scatter(index, 0.618) * 100)}%`,
    '--confetti-sway': `${Math.round(scatter(index, 0.571) * 120 - 60)}px`,
    '--confetti-turn': `${Math.round(scatter(index, 0.869) * 900 - 450)}deg`,
  } as React.CSSProperties,
}));

// Pieces start above the screen and leave below it, so none pop in or fade out.
export const Confetti: React.FC = () => (
  <div className="confetti" aria-hidden="true">
    {PIECES.map(({ Icon, size, style }, index) => (
      <span key={index} className="confetti-piece" style={style}>
        {Icon ? (
          <Icon size={size} fill="currentColor" />
        ) : (
          <span
            className="confetti-paper"
            style={{ height: size * 0.8, width: size * 0.4 }}
          />
        )}
      </span>
    ))}
  </div>
);
