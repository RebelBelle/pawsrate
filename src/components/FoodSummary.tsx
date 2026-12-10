import React from 'react';
import { Bone, Package, Snowflake, Soup } from 'lucide-react';
import type { PetFood } from '../types/petFood';
import {
  formatFoodType,
  formatLifeStage,
  formatProductName,
  getBrand,
} from '../utils/petFoodCatalog';
import type { Species } from '../utils/petProfile';

const FOOD_TYPE_ICONS: Record<PetFood['foodType'], typeof Bone> = {
  dry_kibble: Package,
  wet_food: Soup,
  raw: Snowflake,
  treat: Bone,
};

const SPECIES_BADGES: Record<Species, string> = {
  dog: 'For Dogs',
  cat: 'For Cats',
};

interface FoodSummaryProps {
  food: PetFood;
  petSpecies: Species;
  nameId?: string;
}

export const FoodSummary: React.FC<FoodSummaryProps> = ({
  food,
  petSpecies,
  nameId,
}) => {
  const Icon = FOOD_TYPE_ICONS[food.foodType];
  const badges = [
    formatFoodType(food),
    formatLifeStage(food),
    food.tags.includes('topper') && 'Topper',
    food.species !== petSpecies && SPECIES_BADGES[food.species],
  ].filter(Boolean);

  return (
    <span className="food-summary">
      <span className="food-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <span className="food-summary__text">
        <span className="food-summary__brand">{getBrand(food).name}</span>
        <span id={nameId} className="food-summary__name">
          {formatProductName(food)}
        </span>
        <span className="food-summary__badges">
          {badges.map((badge) => (
            <span
              key={badge as string}
              className="badge bg-secondary-subtle text-secondary-emphasis">
              {badge}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
};
