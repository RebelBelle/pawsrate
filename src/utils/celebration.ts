import type { PetProfile, Species } from './petProfile';

export interface Celebration {
  id: number;
  target: 'pet' | 'confetti';
  message: string;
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
): CelebrationContent | null => {
  if (previous.photo !== saved.photo) {
    return saved.photo
      ? { target: 'pet', message: nextMessage(PHOTO_MESSAGES) }
      : null;
  }

  const isUnchanged = JSON.stringify(previous) === JSON.stringify(saved);
  return isUnchanged
    ? null
    : { target: 'pet', message: nextMessage(PROFILE_MESSAGES[saved.species]) };
};

export const celebrateFood = (
  rating: string | null,
  isNewRating: boolean,
): CelebrationContent | null =>
  isNewRating && rating === 'loved'
    ? { target: 'confetti', message: '' }
    : null;
