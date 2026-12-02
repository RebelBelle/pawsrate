import React from 'react';

interface SaveBubbleProps {
  message: string;
}

// Decorative: the page announces the same text to screen readers.
export const SaveBubble: React.FC<SaveBubbleProps> = ({ message }) => (
  <span className="save-bubble" aria-hidden="true">
    {message}
  </span>
);
