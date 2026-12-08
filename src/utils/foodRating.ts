export const RATING_LABELS: Record<string, string> = {
  loved: 'Loved It',
  not_fan: 'Not a Fan',
  neutral: 'Meh / Neutral',
};

const RATING_BADGE_CLASSES: Record<string, string> = {
  loved: 'bg-success-subtle text-success-emphasis',
  not_fan: 'bg-danger-subtle text-danger-emphasis',
};

export const formatRating = (rating: string | null) =>
  rating ? (RATING_LABELS[rating] ?? 'Not rated') : 'Still testing';

export const getRatingBadgeClass = (rating: string | null) =>
  (rating && RATING_BADGE_CLASSES[rating]) ??
  'bg-secondary-subtle text-secondary-emphasis';
