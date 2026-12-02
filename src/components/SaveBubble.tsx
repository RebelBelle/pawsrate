import React from 'react';

interface SaveBubbleProps {
  message: string;
}

// Decorative: the toast announces the save to screen readers.
export const SaveBubble: React.FC<SaveBubbleProps> = ({ message }) => (
  <span className="save-bubble" aria-hidden="true">
    {message}
  </span>
);
