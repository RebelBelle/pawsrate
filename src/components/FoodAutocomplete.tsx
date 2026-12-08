import React, { useEffect, useId, useRef, useState } from 'react';
import type { PetFood } from '../types/petFood';
import { isComposingText } from '../utils/keyboard';
import { searchPetFoods } from '../utils/petFoodCatalog';
import type { Species } from '../utils/petProfile';
import { FormField } from './FormField';
import { FoodSummary } from './FoodSummary';

interface FoodAutocompleteProps {
  id: string;
  label: string;
  value: string;
  petSpecies: Species;
  onChange: (value: string) => void;
  onSelect: (food: PetFood) => void;
}

export const FoodAutocomplete: React.FC<FoodAutocompleteProps> = ({
  id,
  label,
  value,
  petSpecies,
  onChange,
  onSelect,
}) => {
  const generatedId = useId();
  const listboxId = `${generatedId}-food-options`;
  const helpId = `${generatedId}-food-help`;
  const listboxRef = useRef<HTMLUListElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const options = searchPetFoods(value, petSpecies);
  const isDropdownOpen = isOpen && options !== null;
  const hasOptions = isDropdownOpen && options.length > 0;

  useEffect(() => {
    listboxRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleSelect = (food: PetFood) => {
    close();
    onSelect(food);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isComposingText(event)) return;

    if (event.key === 'Escape' && isDropdownOpen) {
      event.preventDefault();
      close();
      return;
    }

    if (!hasOptions) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((current) =>
          current >= options.length - 1 ? 0 : current + 1,
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((current) =>
          current <= 0 ? options.length - 1 : current - 1,
        );
        break;
      case 'Enter':
        if (activeIndex >= 0) {
          event.preventDefault();
          handleSelect(options[activeIndex]);
        }
        break;
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      close();
    }
  };

  return (
    <div className="autocomplete" onBlur={handleBlur}>
      <FormField
        id={id}
        label={label}
        helpText="Type at least two characters"
        helpTextId={helpId}
        type="search"
        placeholder="Search food name or brand"
        autoComplete="off"
        value={value}
        // Remounts when a chosen food is removed, so search picks up again.
        autoFocus
        aria-describedby={helpId}
        aria-autocomplete="list"
        aria-expanded={isDropdownOpen}
        aria-controls={hasOptions ? listboxId : undefined}
        aria-activedescendant={
          hasOptions && activeIndex >= 0
            ? `${listboxId}-${activeIndex}`
            : undefined
        }
        role="combobox"
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          onChange(event.target.value);
          setActiveIndex(-1);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />
      {isDropdownOpen && (
        <div className="dropdown-menu show autocomplete__menu">
          <p className="autocomplete__message" role="status">
            {options.length === 0
              ? 'No foods match. Try the brand or check the spelling'
              : `${options.length} ${options.length === 1 ? 'food' : 'foods'}`}
          </p>
          {hasOptions && (
            <ul
              ref={listboxRef}
              id={listboxId}
              className="autocomplete__options"
              role="listbox"
              aria-label="Food Suggestions">
              {options.map((food, index) => (
                <li
                  id={`${listboxId}-${index}`}
                  key={food.id}
                  className={[
                    'autocomplete__option',
                    activeIndex === index ? 'autocomplete__option--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  role="option"
                  aria-selected={activeIndex === index}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => handleSelect(food)}>
                  <FoodSummary food={food} petSpecies={petSpecies} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
