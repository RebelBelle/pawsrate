import brandList from '../data/brands.json';
import foodList from '../data/petFoods.json';
import type { PetFood, PetFoodBrand } from '../types/petFood';
import { toSlug } from './petFoodId';
import type { Species } from './petProfile';

// `npm run check` validates both files before building.
const BRANDS = new Map(
  (brandList as PetFoodBrand[]).map((brand) => [brand.slug, brand]),
);
const FOODS = new Map((foodList as PetFood[]).map((food) => [food.id, food]));

const FOOD_TYPE_LABELS: Record<PetFood['foodType'], string> = {
  dry_kibble: 'Dry Kibble',
  wet_food: 'Wet Food',
  raw: 'Raw',
  treat: 'Treat',
};

const RAW_FORMAT_LABELS: Record<NonNullable<PetFood['rawFormat']>, string> = {
  frozen: 'Frozen',
  freeze_dried: 'Freeze-Dried',
  dehydrated: 'Dehydrated',
};

const LIFE_STAGE_LABELS: Record<
  NonNullable<PetFood['lifeStage']>,
  Record<Species, string>
> = {
  growth: { dog: 'Puppy', cat: 'Kitten' },
  adult: { dog: 'Adult', cat: 'Adult' },
  senior: { dog: 'Senior', cat: 'Senior' },
  all: { dog: 'All Life Stages', cat: 'All Life Stages' },
};

export const getPetFood = (id: string) => FOODS.get(id);

export const getBrand = (food: PetFood) =>
  BRANDS.get(food.brandSlug) as PetFoodBrand;

/** The product line and name, without the brand */
export const formatProductName = (food: PetFood) =>
  [food.productLine, food.productName].filter(Boolean).join(' ');

export const formatFoodName = (food: PetFood) =>
  `${getBrand(food).name} ${formatProductName(food)}`;

export const formatFoodType = (food: PetFood) =>
  food.rawFormat
    ? `${RAW_FORMAT_LABELS[food.rawFormat]} Raw`
    : FOOD_TYPE_LABELS[food.foodType];

export const formatLifeStage = (food: PetFood) =>
  food.lifeStage ? LIFE_STAGE_LABELS[food.lifeStage][food.species] : '';

// Search

const MIN_QUERY_CHARACTERS = 2;

const toWords = (texts: string[]) =>
  texts.flatMap((text) => toSlug(text).split('-')).filter(Boolean);

const SEARCH_INDEX = [...FOODS.values()].map((food) => {
  const brand = getBrand(food);

  return {
    food,
    sortName: formatFoodName(food),
    nameWords: toWords([
      brand.name,
      ...brand.aliases,
      food.productLine ?? '',
      food.productName,
      ...food.searchAliases,
    ]),
    otherWords: toWords([
      brand.parentCompany ?? '',
      ...food.mainProteins,
      formatFoodType(food),
      food.foodType === 'dry_kibble' ? 'kibble' : '',
      food.tags.includes('topper') ? 'topper' : '',
    ]),
  };
});

/** Returns null until the query has enough letters or digits to search */
export const searchPetFoods = (query: string, species: Species) => {
  const queryWords = toWords([query]);
  if (queryWords.join('').length < MIN_QUERY_CHARACTERS) return null;

  const startsAny = (words: string[], queryWord: string) =>
    words.some((word) => word.startsWith(queryWord));

  return SEARCH_INDEX.filter(({ nameWords, otherWords }) =>
    queryWords.every(
      (word) => startsAny(nameWords, word) || startsAny(otherWords, word),
    ),
  )
    .map((entry) => ({
      ...entry,
      isNameMatch: queryWords.every((word) => startsAny(entry.nameWords, word)),
    }))
    .sort(
      (a, b) =>
        Number(a.food.species !== species) -
          Number(b.food.species !== species) ||
        Number(b.isNameMatch) - Number(a.isNameMatch) ||
        a.sortName.localeCompare(b.sortName),
    )
    .map(({ food }) => food);
};
