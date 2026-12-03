import type { PetFood } from '../types/petFood.ts';

export const toSlug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const createPetFoodId = (
  food: Pick<
    PetFood,
    'brandSlug' | 'foodType' | 'productLine' | 'productName' | 'species'
  >,
) =>
  [
    food.brandSlug,
    food.productLine ?? '',
    food.productName,
    food.species,
    food.foodType,
  ]
    .map(toSlug)
    .filter(Boolean)
    .join('-');
