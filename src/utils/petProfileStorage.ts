import {
  addSensitivity,
  migrateLegacyFields,
  type ApproximateAge,
  type PetProfile,
  type PetWeight,
} from './petProfile';

const STORAGE_KEY = 'pawsrate:pet-profile';
const PHOTO_PREFIX = 'data:image/jpeg;base64,';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const DEFAULT_PROFILE: PetProfile = {
  name: 'Peso',
  species: 'dog',
  photo: '',
  birthdate: '',
  approximateAge: null,
  weight: null,
  weightUnit: 'lb',
  sensitivities: [],
  dietNotes: '',
};

type SavedValues = Record<string, unknown>;

const readText = (value: unknown) => (typeof value === 'string' ? value : '');

const isRecord = (value: unknown): value is SavedValues =>
  typeof value === 'object' && value !== null;

const readWeight = (value: unknown): PetWeight | null =>
  isRecord(value) &&
  typeof value.amount === 'number' &&
  (value.unit === 'lb' || value.unit === 'kg')
    ? { amount: value.amount, unit: value.unit }
    : null;

const readApproximateAge = (value: unknown): ApproximateAge | null =>
  isRecord(value) &&
  typeof value.amount === 'number' &&
  (value.unit === 'years' || value.unit === 'months') &&
  DATE_PATTERN.test(readText(value.asOf))
    ? { amount: value.amount, unit: value.unit, asOf: readText(value.asOf) }
    : null;

const readProfile = (saved: SavedValues): PetProfile => {
  const photo = readText(saved.photo);
  const birthdate = readText(saved.birthdate);
  const shared = {
    name: readText(saved.name).trim() || DEFAULT_PROFILE.name,
    species: saved.species === 'cat' ? ('cat' as const) : ('dog' as const),
    photo: photo.startsWith(PHOTO_PREFIX) ? photo : '',
    birthdate: DATE_PATTERN.test(birthdate) ? birthdate : '',
  };

  if ('knownSensitivities' in saved) {
    const migrated = migrateLegacyFields(
      readText(saved.age),
      readText(saved.weight),
      readText(saved.knownSensitivities),
      readText(saved.dietNotes),
    );
    return {
      ...shared,
      ...migrated,
      weightUnit: migrated.weight?.unit ?? DEFAULT_PROFILE.weightUnit,
    };
  }

  const weight = readWeight(saved.weight);
  return {
    ...shared,
    approximateAge: readApproximateAge(saved.approximateAge),
    weight,
    weightUnit:
      saved.weightUnit === 'lb' || saved.weightUnit === 'kg'
        ? saved.weightUnit
        : (weight?.unit ?? DEFAULT_PROFILE.weightUnit),
    sensitivities: Array.isArray(saved.sensitivities)
      ? saved.sensitivities
          .filter((item) => typeof item === 'string')
          .reduce<string[]>(addSensitivity, [])
      : [],
    dietNotes: readText(saved.dietNotes),
  };
};

export const savePetProfile = (profile: PetProfile): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
};

// Browser-only storage until accounts exist; replace load and save then.
export const loadPetProfile = (): { profile: PetProfile; error: string } => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return { profile: DEFAULT_PROFILE, error: '' };

    const saved: unknown = JSON.parse(stored);
    if (!isRecord(saved)) throw new Error('Saved profile is not an object');

    const profile = readProfile(saved);
    if ('knownSensitivities' in saved) savePetProfile(profile);
    return { profile, error: '' };
  } catch {
    return {
      profile: DEFAULT_PROFILE,
      error: "Your saved pet profile couldn't be loaded",
    };
  }
};
