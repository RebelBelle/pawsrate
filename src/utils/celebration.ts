import type { PetProfile, Species } from './petProfile';

export interface Celebration {
  id: number;
  target: 'pet' | 'food' | 'none';
  foodIndex?: number;
  message: string;
  detail: string;
}

type CelebrationContent = Omit<Celebration, 'id'>;

const PROFILE_MESSAGES: Record<Species, string[]> = {
  dog: ["Woof, that's me!", 'So fetch!'],
  cat: ["Meow, that's me!", 'Purr-fect!', 'Feline fine!'],
};

const PHOTO_MESSAGES = ['Looking good!', 'My best side!', 'So photogenic!'];

const nextIndexes = new Map<string[], number>();

const nextMessage = (messages: string[]) => {
  const index = nextIndexes.get(messages) ?? 0;
  nextIndexes.set(messages, (index + 1) % messages.length);
  return messages[index];
};

export const celebrateProfile = (
  previous: PetProfile,
  saved: PetProfile,
): CelebrationContent => {
  if (previous.photo !== saved.photo) {
    return saved.photo
      ? {
          target: 'pet',
          message: nextMessage(PHOTO_MESSAGES),
          detail: 'Photo saved',
        }
      : { target: 'none', message: '', detail: 'Photo removed' };
  }

  const isUnchanged = JSON.stringify(previous) === JSON.stringify(saved);
  if (isUnchanged) {
    return { target: 'none', message: '', detail: 'Profile saved' };
  }

  return {
    target: 'pet',
    message: nextMessage(PROFILE_MESSAGES[saved.species]),
    detail: 'Profile saved',
  };
};

export const celebrateFood = (
  foodIndex: number,
  rating: string | null,
  isNewRating: boolean,
): CelebrationContent =>
  isNewRating && rating === 'loved'
    ? { target: 'food', foodIndex, message: '', detail: 'Food saved' }
    : { target: 'none', message: '', detail: 'Food saved' };
