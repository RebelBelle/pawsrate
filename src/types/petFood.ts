import type { CommonSensitivity } from '../data/sensitivities.ts';

export const FOOD_SPECIES = ['dog', 'cat'] as const;
export const FOOD_TYPES = ['dry_kibble', 'wet_food', 'raw', 'treat'] as const;
export const RAW_FORMATS = ['frozen', 'freeze_dried', 'dehydrated'] as const;
// Growth covers both puppies and kittens.
export const LIFE_STAGES = ['growth', 'adult', 'senior', 'all'] as const;

export interface PetFood {
  /** Never changes once added, even if the food is renamed */
  id: string;
  brandSlug: string;
  /** One of the brand's lines, or null */
  productLine: string | null;
  productName: string;
  species: (typeof FOOD_SPECIES)[number];
  foodType: (typeof FOOD_TYPES)[number];
  /** Required for raw food, null for everything else */
  rawFormat: (typeof RAW_FORMATS)[number] | null;
  /** Null when the brand does not state one */
  lifeStage: (typeof LIFE_STAGES)[number] | null;
  mainProteins: string[];
  /** Groups the label clearly lists. Absence never means a food is free of one. */
  contains: CommonSensitivity[];
  /** Groups a vague ingredient could hide, such as "animal fat" */
  unclear: CommonSensitivity[];
  /** Plain facts only, never brand claims such as "chicken-free" */
  tags: string[];
  searchAliases: string[];
  sourceUrl: string;
  /** YYYY-MM-DD */
  checkedOn: string;
}

export interface PetFoodBrand {
  name: string;
  slug: string;
  /** The company shoppers would search for, such as Petcurean, or null */
  parentCompany: string | null;
  aliases: string[];
  lines: string[];
}
