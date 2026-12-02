import { toDateString } from './date';

export type Species = 'dog' | 'cat';
export type WeightUnit = 'lb' | 'kg';
export type AgeUnit = 'years' | 'months';

export interface PetWeight {
  amount: number;
  unit: WeightUnit;
}

export interface ApproximateAge {
  amount: number;
  unit: AgeUnit;
  asOf: string;
}

export interface PetProfile {
  name: string;
  species: Species;
  photo: string;
  birthdate: string;
  approximateAge: ApproximateAge | null;
  weight: PetWeight | null;
  weightUnit: WeightUnit;
  sensitivities: string[];
  dietNotes: string;
}

export interface AgeDraft {
  birthdate: string;
  isApproximate: boolean;
  amount: string;
  unit: AgeUnit;
}

export interface WeightDraft {
  amount: string;
  unit: WeightUnit;
}

export interface SensitivitiesDraft {
  items: string[];
  pending: string;
}

export const SPECIES_LABELS: Record<Species, string> = {
  dog: 'Dog',
  cat: 'Cat',
};

export const COMMON_SENSITIVITIES = [
  'Beef',
  'Chicken',
  'Corn',
  'Dairy',
  'Egg',
  'Fish',
  'Lamb',
  'Soy',
  'Wheat',
];

const LB_PER_KG = 2.2046226218;
const MAX_WEIGHT: Record<WeightUnit, number> = { lb: 350, kg: 159 };
const MAX_AGE_YEARS = 40;

const parseAmount = (text: string) => {
  const normalized = text.trim().replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
};

const pluralize = (count: number, unit: string) =>
  `${count} ${unit}${count === 1 ? '' : 's'}`;

const monthsSince = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  const today = new Date();
  const months =
    (today.getFullYear() - year) * 12 + today.getMonth() + 1 - month;

  return Math.max(0, today.getDate() < day ? months - 1 : months);
};

// Age

const currentApproximateMonths = ({ amount, unit, asOf }: ApproximateAge) =>
  (unit === 'years' ? amount * 12 : amount) + monthsSince(asOf);

const currentApproximateAge = (age: ApproximateAge) => {
  const months = currentApproximateMonths(age);

  return age.unit === 'years' || months >= 24
    ? { amount: Math.floor(months / 12), unit: 'years' as const }
    : { amount: months, unit: 'months' as const };
};

export const formatAge = ({ birthdate, approximateAge }: PetProfile) => {
  if (birthdate) {
    const totalMonths = monthsSince(birthdate);
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    if (totalMonths === 0) return 'Under 1 month';
    return [
      years > 0 && pluralize(years, 'year'),
      months > 0 && pluralize(months, 'month'),
    ]
      .filter(Boolean)
      .join(', ');
  }

  if (approximateAge) {
    const { amount, unit } = currentApproximateAge(approximateAge);
    return `About ${pluralize(amount, unit.slice(0, -1))}`;
  }

  return '';
};

export const createAgeDraft = (profile: PetProfile): AgeDraft => {
  const approximate =
    profile.approximateAge && currentApproximateAge(profile.approximateAge);

  return {
    birthdate: profile.birthdate,
    isApproximate: approximate !== null,
    amount: approximate ? String(approximate.amount) : '',
    unit: approximate?.unit ?? 'years',
  };
};

export const validateAge = (draft: AgeDraft) => {
  if (!draft.isApproximate) {
    if (draft.birthdate > toDateString(new Date())) {
      return "Enter a birthdate that isn't in the future";
    }
    return draft.birthdate && monthsSince(draft.birthdate) > MAX_AGE_YEARS * 12
      ? `Enter a birthdate within the last ${MAX_AGE_YEARS} years`
      : '';
  }

  if (!draft.amount.trim()) return '';
  const amount = parseAmount(draft.amount);
  if (!Number.isInteger(amount) || amount < 1) {
    return 'Enter a whole number, such as 4';
  }
  const maxAmount = MAX_AGE_YEARS * (draft.unit === 'years' ? 1 : 12);
  return amount > maxAmount
    ? `Enter an age up to ${maxAmount} ${draft.unit}`
    : '';
};

export const applyAgeDraft = (
  profile: PetProfile,
  draft: AgeDraft,
): PetProfile => {
  if (!draft.isApproximate) {
    return { ...profile, birthdate: draft.birthdate, approximateAge: null };
  }

  const previous = createAgeDraft(profile);
  const isUnchanged =
    previous.isApproximate &&
    previous.amount === draft.amount.trim() &&
    previous.unit === draft.unit;
  if (isUnchanged) return profile;

  return {
    ...profile,
    birthdate: '',
    approximateAge: draft.amount.trim()
      ? {
          amount: parseAmount(draft.amount),
          unit: draft.unit,
          asOf: toDateString(new Date()),
        }
      : null,
  };
};

// Weight

export const formatWeight = (weight: PetWeight | null) =>
  weight ? `${weight.amount} ${weight.unit}` : '';

export const createWeightDraft = (
  weight: PetWeight | null,
  unit: WeightUnit,
): WeightDraft => ({
  amount: weight ? String(weight.amount) : '',
  unit: weight?.unit ?? unit,
});

export const convertWeightDraft = (
  draft: WeightDraft,
  unit: WeightUnit,
): WeightDraft => {
  const amount = parseAmount(draft.amount);
  if (draft.unit === unit || Number.isNaN(amount)) return { ...draft, unit };

  const converted = unit === 'kg' ? amount / LB_PER_KG : amount * LB_PER_KG;
  return { amount: String(Math.round(converted * 10) / 10), unit };
};

export const validateWeight = ({ amount, unit }: WeightDraft) => {
  if (!amount.trim()) return '';
  const value = parseAmount(amount);
  if (!(Math.round(value * 10) / 10 > 0)) {
    return 'Enter a weight above 0, such as 12.5';
  }
  return value > MAX_WEIGHT[unit]
    ? `Enter a weight up to ${MAX_WEIGHT[unit]} ${unit}`
    : '';
};

export const parseWeightDraft = (draft: WeightDraft): PetWeight | null =>
  draft.amount.trim()
    ? {
        amount: Math.round(parseAmount(draft.amount) * 10) / 10,
        unit: draft.unit,
      }
    : null;

// Sensitivities

export const addSensitivity = (items: string[], text: string) => {
  const item = text.trim();
  const isDuplicate = items.some(
    (current) => current.toLowerCase() === item.toLowerCase(),
  );
  if (!item || isDuplicate) return items;

  const common = COMMON_SENSITIVITIES.find(
    (current) => current.toLowerCase() === item.toLowerCase(),
  );
  return [...items, common ?? item];
};

// Profiles saved before structured fields existed

const parseLegacyAge = (text: string): ApproximateAge | null => {
  const match = /^(\d+)\s*(years?|yrs?|y|months?|mos?)?(\s+old)?$/i.exec(text);
  if (!match) return null;

  const unit: AgeUnit = /^m/i.test(match[2] ?? '') ? 'months' : 'years';
  const draft = { birthdate: '', isApproximate: true, amount: match[1], unit };
  return validateAge(draft)
    ? null
    : {
        amount: Number(match[1]),
        unit,
        asOf: toDateString(new Date()),
      };
};

const parseLegacyWeight = (text: string): PetWeight | null => {
  const match = /^([\d.]+)\s*(lbs?|pounds?|kgs?|kilograms?)$/i.exec(text);
  if (!match) return null;

  const unit: WeightUnit = /^k/i.test(match[2]) ? 'kg' : 'lb';
  const draft = { amount: match[1], unit };
  return validateWeight(draft) ? null : parseWeightDraft(draft);
};

export const migrateLegacyFields = (
  age: string,
  weight: string,
  knownSensitivities: string,
  dietNotes: string,
) => {
  const approximateAge = parseLegacyAge(age.trim());
  const parsedWeight = parseLegacyWeight(weight.trim());
  const keptText = [
    age.trim() && !approximateAge && `Age: ${age.trim()}`,
    weight.trim() && !parsedWeight && `Weight: ${weight.trim()}`,
  ];

  return {
    approximateAge,
    weight: parsedWeight,
    sensitivities: knownSensitivities
      .split(/[,;\n]/)
      .reduce<string[]>(addSensitivity, []),
    dietNotes: [dietNotes, ...keptText].filter(Boolean).join('\n'),
  };
};
