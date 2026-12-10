import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { formatDate, toDateString } from '../utils/date';
import { hasIncompleteInput } from '../utils/form';
import { formatRating, getRatingBadgeClass } from '../utils/foodRating';
import { getPetFood } from '../utils/petFoodCatalog';
import type { Species } from '../utils/petProfile';
import { Button } from './Button';
import { FormField } from './FormField';
import { FoodAutocomplete } from './FoodAutocomplete';
import { FoodSummary } from './FoodSummary';

interface RatingOption {
  id: string;
  label: string;
}

interface DrawerRateFoodProps {
  isOpen: boolean;
  onClose: () => void;
  petName: string;
  petSpecies: Species;
  loggedFoods: FormData[];
  initialFood?: FormData;
  error?: string;
  width?: string;
  onSave?: (formData: FormData) => void;
}

export interface FormData {
  /** Product facts such as name and type are looked up by this id */
  foodId: string;
  rating: string | null;
  dateTried: string;
  notes: string;
}

const RATING_OPTIONS: RatingOption[] = [
  { id: 'loved', label: 'Loved It' },
  { id: 'not_fan', label: 'Not a Fan' },
  { id: 'neutral', label: 'Meh / Neutral' },
];

const createEmptyFormData = (): FormData => ({
  foodId: '',
  rating: null,
  dateTried: toDateString(new Date()),
  notes: '',
});

const PreviousTries: React.FC<{ tries: FormData[] }> = ({ tries }) => {
  if (tries.length === 0) return null;

  const [latest] = [...tries].sort((a, b) =>
    b.dateTried.localeCompare(a.dateTried),
  );

  return (
    <p className="food-choice__tries">
      <span className="badge bg-secondary-subtle text-secondary-emphasis">
        Tried {tries.length === 1 ? 'once' : `${tries.length} times`}
      </span>
      {latest.dateTried && (
        <span>
          Last{' '}
          <time dateTime={latest.dateTried}>
            {formatDate(latest.dateTried)}
          </time>
        </span>
      )}
      <span className={`badge ${getRatingBadgeClass(latest.rating)}`}>
        {formatRating(latest.rating)}
      </span>
    </p>
  );
};

export const DrawerRateFood: React.FC<DrawerRateFoodProps> = ({
  isOpen,
  onClose,
  petName,
  petSpecies,
  loggedFoods,
  initialFood,
  error,
  width = '580px',
  onSave,
}) => {
  const [formData, setFormData] = useState<FormData>(() =>
    initialFood ? { ...initialFood } : createEmptyFormData(),
  );
  const [searchText, setSearchText] = useState('');
  // Kept from opening, so a save doesn't change the drawer as it closes.
  const [previousEntries] = useState(loggedFoods);
  const [hasPartialDate, setHasPartialDate] = useState(false);
  const [dateError, setDateError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const foodChoiceRef = useRef<HTMLElement>(null);
  const isEditing = initialFood !== undefined;
  const selectedFood = getPetFood(formData.foodId);
  const hasChanges =
    hasPartialDate || JSON.stringify(formData) !== JSON.stringify(initialFood);
  const canSave = isEditing ? hasChanges : selectedFood !== undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open === isOpen) return;

    if (!isOpen) {
      dialog.close();
      return;
    }

    // A menu item is hidden once its menu closes, so return focus to its button.
    document.activeElement
      ?.closest('.dropdown')
      ?.querySelector<HTMLElement>('[data-bs-toggle="dropdown"]')
      ?.focus();
    dialog.showModal();
    dialog.querySelector<HTMLElement>('#food-name')?.focus();
  }, [isOpen]);

  // The search field is gone once a food is chosen, so focus moves to the choice.
  useEffect(() => {
    if (!isEditing && selectedFood) foodChoiceRef.current?.focus();
  }, [isEditing, selectedFood]);

  const handleSave = () => {
    if (dialogRef.current && hasIncompleteInput(dialogRef.current)) {
      setDateError('Enter a complete date');
      dialogRef.current.querySelector<HTMLElement>('#date-tried')?.focus();
      return;
    }

    onSave?.(formData);
  };

  const handleRatingChange = (ratingId: string) => {
    setFormData((prev) => ({
      ...prev,
      rating: prev.rating === ratingId ? null : ratingId,
    }));
  };

  return (
    <dialog
      ref={dialogRef}
      className="drawer-panel"
      style={{ width }}
      aria-labelledby="drawer-title"
      onClose={onClose}
      onKeyUp={(event) =>
        setHasPartialDate(hasIncompleteInput(event.currentTarget))
      }
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        const isBackdrop = event.target === event.currentTarget;
        if (isBackdrop && pressedBackdrop.current) onClose();
      }}>
      {/* Header */}
      <div className="drawer-header" data-bs-theme="dark">
        <h2 id="drawer-title" className="mb-0">
          {isEditing ? 'Edit Food' : 'Rate a New Food'}
        </h2>
        <button
          type="button"
          className="btn-close"
          onClick={onClose}
          aria-label="Close Drawer"></button>
      </div>

      {/* Content */}
      <div className="drawer-content">
        {/* Food */}
        {selectedFood ? (
          <div className="form-field">
            <p className="form-label">Food</p>
            <section
              ref={foodChoiceRef}
              className="food-choice focus-ring"
              tabIndex={-1}
              aria-labelledby="selected-food-name">
              <div className="food-choice__header">
                <FoodSummary
                  food={selectedFood}
                  petSpecies={petSpecies}
                  nameId="selected-food-name"
                />
                {!isEditing && (
                  <Button
                    className="btn-light btn-icon rounded-circle"
                    aria-label="Change Food"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, foodId: '' }))
                    }>
                    <X size={18} aria-hidden="true" />
                  </Button>
                )}
              </div>
              {!isEditing && (
                <PreviousTries
                  tries={previousEntries.filter(
                    (food) => food.foodId === selectedFood.id,
                  )}
                />
              )}
            </section>
          </div>
        ) : (
          <FoodAutocomplete
            id="food-name"
            label="Food Name or Brand"
            value={searchText}
            petSpecies={petSpecies}
            onChange={setSearchText}
            onSelect={(food) =>
              setFormData((prev) => ({ ...prev, foodId: food.id }))
            }
          />
        )}

        {/* Rating Section */}
        <div className="form-field">
          <p id="food-rating-label" className="form-label">
            How did {petName} like it?
          </p>
          <div
            className="rating-options"
            role="group"
            aria-labelledby="food-rating-label">
            {RATING_OPTIONS.map((option) => (
              <button
                type="button"
                aria-pressed={formData.rating === option.id}
                key={option.id}
                className={`btn btn-outline-secondary ${formData.rating === option.id ? 'rating-button--selected' : ''}`}
                onClick={() => handleRatingChange(option.id)}>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <FormField
          id="date-tried"
          label="Date Tried"
          type="date"
          value={formData.dateTried}
          error={dateError}
          onChange={(e) => {
            setDateError('');
            setFormData((prev) => ({
              ...prev,
              dateTried: e.target.value,
            }));
          }}
        />

        {/* Notes Section */}
        <FormField
          as="textarea"
          id="food-notes"
          label="Notes (Optional)"
          placeholder="Any observations or notes"
          rows={3}
          value={formData.notes}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, notes: e.target.value }))
          }
        />
        {error && (
          <p className="small text-danger mb-0" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Footer Actions */}
      <div className="drawer-footer">
        <Button className="btn-light" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={!canSave} onClick={handleSave}>
          {isEditing ? 'Save Changes' : 'Save'}
        </Button>
      </div>
    </dialog>
  );
};
