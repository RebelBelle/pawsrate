import { readFileSync } from 'node:fs';
import { COMMON_SENSITIVITIES } from '../src/data/sensitivities.ts';
import {
  FOOD_SPECIES,
  FOOD_TYPES,
  HELD_REASONS,
  LIFE_STAGES,
  RAW_FORMATS,
  type HeldFood,
  type PetFood,
  type PetFoodBrand,
} from '../src/types/petFood.ts';
import { createPetFoodId, toSlug } from '../src/utils/petFoodId.ts';

// Raise this only on purpose; the data ships with the app.
const MAX_FOODS = 100;
const MAX_SIMILARITY = 0.85;
// Similar names that a person confirmed are different foods.
const CONFIRMED_DIFFERENT = [
  [
    'performatrin-ultra-freeze-dried-raw-bites-duck-and-turkey-recipe-dog-raw',
    'performatrin-ultra-freeze-dried-raw-patties-duck-and-turkey-recipe-dog-raw',
  ],
  [
    'performatrin-ultra-freeze-dried-raw-bites-lamb-and-pork-recipe-dog-raw',
    'performatrin-ultra-freeze-dried-raw-patties-lamb-and-pork-recipe-dog-raw',
  ],
];
const PACKAGING = /(^|[^a-z])(lbs?|oz|kgs?|bags?|canned|cans?|pouch(es)?)\b/i;
const MARKETING = /\b(grain[- ]free|formula|all life stages)\b/i;
const CLAIMS = /\bfree\b|limited ingredient|hypoallergenic/i;
const SMART_CHARACTERS = /[\u2018\u2019\u201c\u201d\u2013\u2014\u2026\u00a0]/;

type Data = Record<string, unknown>;
type FieldCheck = (value: unknown) => boolean;

const errors: string[] = [];

const isRecord = (value: unknown): value is Data =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value === value.trim();

const isOneOf =
  (options: readonly string[]): FieldCheck =>
  (value) =>
    typeof value === 'string' && options.includes(value);

const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.every(isText) &&
  new Set(value.map((item) => item.toLowerCase())).size === value.length;

const isSensitivityList: FieldCheck = (value) =>
  isTextList(value) && value.every(isOneOf(COMMON_SENSITIVITIES));

const isPastDate: FieldCheck = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value) &&
    date.getTime() <= Date.now()
  );
};

const isSecureUrl: FieldCheck = (value) =>
  typeof value === 'string' &&
  URL.canParse(value) &&
  new URL(value).protocol === 'https:';

const hasBadCharacters = (value: unknown): boolean => {
  if (typeof value === 'string') {
    return SMART_CHARACTERS.test(value) || value !== value.normalize('NFC');
  }
  if (Array.isArray(value)) return value.some(hasBadCharacters);
  return isRecord(value) && Object.values(value).some(hasBadCharacters);
};

const FOOD_FIELDS: Record<keyof PetFood, FieldCheck> = {
  id: isText,
  brandSlug: isText,
  productLine: (value) => value === null || isText(value),
  productName: isText,
  species: isOneOf(FOOD_SPECIES),
  foodType: isOneOf(FOOD_TYPES),
  rawFormat: (value) => value === null || isOneOf(RAW_FORMATS)(value),
  lifeStage: (value) => value === null || isOneOf(LIFE_STAGES)(value),
  mainProteins: isTextList,
  contains: isSensitivityList,
  unclear: isSensitivityList,
  tags: isTextList,
  searchAliases: isTextList,
  sourceUrl: isSecureUrl,
  checkedOn: isPastDate,
};

const BRAND_FIELDS: Record<keyof PetFoodBrand, FieldCheck> = {
  name: isText,
  slug: isText,
  parentCompany: (value) => value === null || isText(value),
  aliases: isTextList,
  lines: isTextList,
};

const HELD_FIELDS: Record<keyof HeldFood, FieldCheck> = {
  name: isText,
  brand: isText,
  reason: isOneOf(HELD_REASONS),
  note: (value) => value === null || isText(value),
  triedUrl: (value) => value === null || isSecureUrl(value),
  lastTried: isPastDate,
};

const readList = (path: string): Data[] => {
  try {
    const list: unknown = JSON.parse(readFileSync(path, 'utf8'));
    if (Array.isArray(list) && list.every(isRecord)) return list;
    errors.push(`${path}: expected a list of objects`);
  } catch (error) {
    errors.push(`${path}: ${(error as Error).message}`);
  }
  return [];
};

const checkFields = (
  data: Data,
  fields: Record<string, FieldCheck>,
  label: string,
) => {
  const invalid = Object.keys(fields)
    .filter((field) => !fields[field](data[field]))
    .map((field) =>
      field in data
        ? `invalid ${field}: ${JSON.stringify(data[field])}`
        : `missing ${field}`,
    );
  const unknown = Object.keys(data)
    .filter((field) => !(field in fields))
    .map((field) => `unknown field ${field}`);
  const problems = [...invalid, ...unknown];
  if (hasBadCharacters(data)) {
    problems.push('smart quotes or unusual characters');
  }

  errors.push(...problems.map((problem) => `${label}: ${problem}`));
  return problems.length === 0;
};

// Share of characters that match, using Levenshtein distance.
const getSimilarity = (a: string, b: string) => {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return 1 - row[b.length] / Math.max(a.length, b.length, 1);
};

const checkBrands = (list: Data[]) => {
  const brands = new Map<string, PetFoodBrand>();
  const owners = new Map<string, string>();

  list.forEach((data, index) => {
    const label = `Brand ${isText(data.name) ? data.name : index + 1}`;
    if (!checkFields(data, BRAND_FIELDS, label)) return;

    const brand = data as unknown as PetFoodBrand;
    if (brand.slug !== toSlug(brand.name)) {
      errors.push(`${label}: slug should be ${toSlug(brand.name)}`);
    }
    if (brand.parentCompany?.toLowerCase() === brand.name.toLowerCase()) {
      errors.push(`${label}: parentCompany repeats the brand, use null`);
    }
    const names = [brand.name, ...brand.aliases];
    new Set(names.map((name) => name.toLowerCase())).forEach((name) => {
      const owner = owners.get(name);
      if (owner) errors.push(`${label}: "${name}" already belongs to ${owner}`);
      owners.set(name, brand.name);
    });
    brands.set(brand.slug, brand);
  });

  return brands;
};

const checkFood = (food: PetFood, brands: Map<string, PetFoodBrand>) => {
  const problems: string[] = [];
  const brand = brands.get(food.brandSlug);
  const unlistedProteins = COMMON_SENSITIVITIES.filter(
    (item) => food.mainProteins.includes(item) && !food.contains.includes(item),
  );
  const overlap = food.contains.filter((item) => food.unclear.includes(item));

  if (!brand) problems.push(`unknown brand ${food.brandSlug}`);
  else if (food.productLine && !brand.lines.includes(food.productLine)) {
    problems.push(`${brand.name} has no line "${food.productLine}"`);
  }
  // An id never changes once added, even if the food is renamed.
  if (food.id !== toSlug(food.id)) {
    problems.push(`id should look like ${toSlug(food.id)}`);
  }
  if ((food.foodType === 'raw') !== (food.rawFormat !== null)) {
    problems.push('rawFormat is required for raw food and null otherwise');
  }
  if (PACKAGING.test(food.productName)) {
    problems.push('productName includes a size or package');
  }
  if (MARKETING.test(food.productName)) {
    problems.push('productName includes marketing words');
  }
  if (food.tags.some((tag) => CLAIMS.test(tag))) {
    problems.push('tags include a brand claim');
  }
  if (unlistedProteins.length > 0) {
    problems.push(`${unlistedProteins.join(', ')} should be in contains`);
  }
  if (overlap.length > 0) {
    problems.push(`${overlap.join(', ')} cannot be in contains and unclear`);
  }

  errors.push(...problems.map((problem) => `${food.id}: ${problem}`));
};

const getProteinKey = (food: PetFood) =>
  food.mainProteins
    .map((protein) => protein.toLowerCase())
    .sort()
    .join();

const checkDuplicates = (foods: PetFood[]) => {
  foods.forEach((food, index) => {
    foods.slice(index + 1).forEach((other) => {
      if (food.id === other.id) {
        errors.push(`${food.id}: duplicate id`);
        return;
      }
      if (createPetFoodId(food) === createPetFoodId(other)) {
        errors.push(`${food.id}: same food as ${other.id}`);
        return;
      }

      const isSameGroup =
        food.brandSlug === other.brandSlug &&
        food.foodType === other.foodType &&
        food.species === other.species &&
        getProteinKey(food) === getProteinKey(other);
      const similarity = getSimilarity(
        toSlug(`${food.productLine ?? ''} ${food.productName}`),
        toSlug(`${other.productLine ?? ''} ${other.productName}`),
      );
      const isConfirmed = CONFIRMED_DIFFERENT.some(
        (ids) => ids.includes(food.id) && ids.includes(other.id),
      );
      if (isSameGroup && !isConfirmed && similarity > MAX_SIMILARITY) {
        const percent = Math.round(similarity * 100);
        errors.push(`${food.id}: ${percent}% similar to ${other.id}`);
      }
    });
  });
};

// A held food whose name holds a brand name and a recorded product name
// was probably added since; remove it from the held list.
const checkHeldFoods = (
  list: Data[],
  foods: PetFood[],
  brands: Map<string, PetFoodBrand>,
) => {
  const names = new Set<string>();
  list.forEach((data, index) => {
    const label = `Held ${isText(data.name) ? data.name : index + 1}`;
    if (!checkFields(data, HELD_FIELDS, label)) return;

    const held = data as unknown as HeldFood;
    const slug = toSlug(held.name);
    if (names.has(slug)) errors.push(`${label}: listed twice`);
    names.add(slug);

    const added = foods.find((food) => {
      const brand = brands.get(food.brandSlug);
      const brandNames = brand ? [brand.name, ...brand.aliases] : [];
      return (
        brandNames.some((name) => slug.includes(toSlug(name))) &&
        slug.includes(toSlug(food.productName))
      );
    });
    if (added) errors.push(`${label}: may already be added as ${added.id}`);
  });
};

const [
  foodsPath = 'src/data/petFoods.json',
  brandsPath = 'src/data/brands.json',
  heldPath = 'src/data/heldFoods.json',
] = process.argv.slice(2);

const brands = checkBrands(readList(brandsPath));
const foodList = readList(foodsPath);
const foods = foodList
  .filter((data, index) =>
    checkFields(
      data,
      FOOD_FIELDS,
      isText(data.id) ? data.id : `Food ${index + 1}`,
    ),
  )
  .map((data) => data as unknown as PetFood);

if (foodList.length > MAX_FOODS) {
  errors.push(`${foodList.length} foods is over the cap of ${MAX_FOODS}`);
}
foods.forEach((food) => checkFood(food, brands));
checkDuplicates(foods);
const heldList = readList(heldPath);
checkHeldFoods(heldList, foods, brands);

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) found`);
  process.exitCode = 1;
} else {
  console.log(
    `${foods.length} of ${MAX_FOODS} foods, ${brands.size} brands, ${heldList.length} held OK`,
  );
}
