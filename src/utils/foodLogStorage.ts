import type { FormData as FoodEntry } from '../components/DrawerRateFood';
import { RATING_LABELS } from './foodRating';

const STORAGE_KEY = 'pawsrate:food-log';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isFoodEntry = (value: unknown): value is FoodEntry => {
  if (typeof value !== 'object' || value === null) return false;

  const { foodId, rating, dateTried, notes } = value as Record<string, unknown>;
  return (
    typeof foodId === 'string' &&
    foodId !== '' &&
    (rating === null ||
      (typeof rating === 'string' && rating in RATING_LABELS)) &&
    typeof dateTried === 'string' &&
    (dateTried === '' || DATE_PATTERN.test(dateTried)) &&
    typeof notes === 'string'
  );
};

export const saveFoodLog = (entries: FoodEntry[]): boolean => {
  try {
    const saved = entries.map(({ foodId, rating, dateTried, notes }) => ({
      foodId,
      rating,
      dateTried,
      notes,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
};

export const loadFoodLog = (): { entries: FoodEntry[]; error: string } => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return { entries: [], error: '' };

    const saved: unknown = JSON.parse(stored);
    if (!Array.isArray(saved)) throw new Error('Saved food log is not a list');

    const entries = saved.filter(isFoodEntry);
    return {
      entries,
      error:
        entries.length === saved.length
          ? ''
          : "Some of your saved foods couldn't be loaded",
    };
  } catch {
    return { entries: [], error: "Your saved foods couldn't be loaded" };
  }
};
