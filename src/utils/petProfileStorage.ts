import type { PetProfile } from '../components/PetProfileModal';

const STORAGE_KEY = 'pawsrate:pet-profile';
const PHOTO_PREFIX = 'data:image/jpeg;base64,';

const DEFAULT_PROFILE: PetProfile = {
  name: 'Peso',
  age: '',
  weight: '',
  dietNotes: '',
  knownSensitivities: '',
  photo: '',
};

// Browser-only storage until accounts exist; replace these two functions then.
export const loadPetProfile = (): { profile: PetProfile; error: string } => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return { profile: DEFAULT_PROFILE, error: '' };

    const saved = JSON.parse(stored) as Record<string, unknown>;
    const readText = (field: keyof PetProfile) => {
      const value = saved[field];
      return typeof value === 'string' ? value : '';
    };
    const photo = readText('photo');

    return {
      profile: {
        name: readText('name').trim() || DEFAULT_PROFILE.name,
        age: readText('age'),
        weight: readText('weight'),
        dietNotes: readText('dietNotes'),
        knownSensitivities: readText('knownSensitivities'),
        photo: photo.startsWith(PHOTO_PREFIX) ? photo : '',
      },
      error: '',
    };
  } catch {
    return {
      profile: DEFAULT_PROFILE,
      error: "Your saved pet profile couldn't be loaded",
    };
  }
};

export const savePetProfile = (profile: PetProfile): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
};
