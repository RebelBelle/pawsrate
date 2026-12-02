import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  addSensitivity,
  applyAgeDraft,
  createAgeDraft,
  createWeightDraft,
  parseWeightDraft,
  validateAge,
  validateWeight,
  type PetProfile,
} from '../utils/petProfile';
import { hasIncompleteInput } from '../utils/form';
import { isComposingText } from '../utils/keyboard';
import { Button } from './Button';
import { PetAgeFields } from './PetAgeFields';
import { PetDietNotesField } from './PetDietNotesField';
import { PetNameField } from './PetNameField';
import { PetSensitivitiesFields } from './PetSensitivitiesFields';
import { PetSpeciesField } from './PetSpeciesField';
import { PetWeightFields } from './PetWeightFields';

interface PetProfileFormProps {
  photoButton: React.ReactNode;
  profile: PetProfile;
  onCancel: () => void;
  onSave: (profile: PetProfile) => void;
}

const createDraft = (profile: PetProfile) => ({
  name: profile.name,
  species: profile.species,
  age: createAgeDraft(profile),
  weight: createWeightDraft(profile.weight, profile.weightUnit),
  sensitivities: { items: profile.sensitivities, pending: '' },
  dietNotes: profile.dietNotes,
});

type FormView = 'basics' | 'food';
type ProfileDraft = ReturnType<typeof createDraft>;

const NO_ERRORS = { name: '', age: '', weight: '' };

export const PetProfileForm: React.FC<PetProfileFormProps> = ({
  photoButton,
  profile,
  onCancel,
  onSave,
}) => {
  const [initialDraft] = useState(() => createDraft(profile));
  const [draft, setDraft] = useState(initialDraft);
  const [hasPartialDate, setHasPartialDate] = useState(false);
  const [view, setView] = useState<FormView>('basics');
  const [errors, setErrors] = useState(NO_ERRORS);
  const formRef = useRef<HTMLFormElement>(null);
  const shouldFocusError = useRef(false);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const foodButtonRef = useRef<HTMLButtonElement>(null);
  const previousView = useRef<FormView>('basics');
  const formId = useId();

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('#pet-name')?.focus();
  }, []);

  useEffect(() => {
    if (view === previousView.current) return;

    previousView.current = view;
    const target = view === 'food' ? backButtonRef : foodButtonRef;
    target.current?.focus();
  }, [view]);

  useEffect(() => {
    if (!shouldFocusError.current) return;

    shouldFocusError.current = false;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [errors]);

  const updateDraft = <Field extends keyof ProfileDraft>(
    field: Field,
    value: ProfileDraft[Field],
  ) => {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field in errors && errors[field as keyof typeof errors]) {
      setErrors((current) => ({ ...current, [field]: '' }));
    }
  };

  const errorIdFor = (field: keyof typeof errors) =>
    errors[field] ? `${formId}-${field}` : undefined;

  const renderError = (field: keyof typeof errors) =>
    errors[field] && (
      <p
        id={errorIdFor(field)}
        className="small text-danger mt-2 mb-0"
        role="alert">
        {errors[field]}
      </p>
    );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const hasIncompleteDate = hasIncompleteInput(event.currentTarget);
    const nextErrors = {
      name: draft.name.trim() ? '' : 'Enter a pet name',
      age: hasIncompleteDate ? 'Enter a complete date' : validateAge(draft.age),
      weight: validateWeight(draft.weight),
    };
    if (Object.values(nextErrors).some(Boolean)) {
      shouldFocusError.current = true;
      setErrors(nextErrors);
      setView('basics');
      return;
    }

    onSave({
      ...applyAgeDraft(profile, draft.age),
      name: draft.name.trim(),
      species: draft.species,
      weight: parseWeightDraft(draft.weight),
      weightUnit: draft.weight.unit,
      sensitivities: addSensitivity(
        draft.sensitivities.items,
        draft.sensitivities.pending,
      ),
      dietNotes: draft.dietNotes.trim(),
    });
  };

  const hasChanges =
    hasPartialDate || JSON.stringify(draft) !== JSON.stringify(initialDraft);

  const closeButton = (
    <Button
      size="sm"
      className="btn-light btn-icon rounded-circle align-self-start flex-shrink-0 ms-auto"
      aria-label="Cancel Editing"
      onClick={onCancel}>
      <X size={16} aria-hidden="true" />
    </Button>
  );
  const foodSummary = [
    ...addSensitivity(draft.sensitivities.items, draft.sensitivities.pending),
    draft.dietNotes.trim(),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <form
      ref={formRef}
      className="pet-profile-form"
      aria-label="Edit Pet Profile"
      noValidate
      onKeyDown={(event) => {
        const isInMenu = (event.target as Element).closest('.dropdown');
        if (event.key !== 'Escape' || isInMenu || isComposingText(event))
          return;
        if (view === 'food') setView('basics');
        else onCancel();
      }}
      onKeyUp={(event) =>
        setHasPartialDate(hasIncompleteInput(event.currentTarget))
      }
      onSubmit={handleSubmit}>
      <div className="pet-profile-form-views">
        <div
          className={`pet-profile-form-view ${view === 'basics' ? '' : 'invisible'}`}>
          <div className="pet-profile-header">
            {photoButton}
            <h2 className="dashboard-title">Edit Profile</h2>
            {closeButton}
          </div>
          <div>
            <div className="d-flex gap-3">
              <PetNameField
                errorId={errorIdFor('name')}
                value={draft.name}
                onChange={(name) => updateDraft('name', name)}
              />
              <PetSpeciesField
                value={draft.species}
                onChange={(species) => updateDraft('species', species)}
              />
            </div>
            {renderError('name')}
          </div>
          <div>
            <div className="pet-profile-form-group">
              <PetAgeFields
                draft={draft.age}
                errorId={errorIdFor('age')}
                onChange={(age) => updateDraft('age', age)}
              />
            </div>
            {renderError('age')}
          </div>
          <div>
            <PetWeightFields
              draft={draft.weight}
              errorId={errorIdFor('weight')}
              onChange={(weight) => updateDraft('weight', weight)}
            />
            {renderError('weight')}
          </div>
          <button
            ref={foodButtonRef}
            type="button"
            className="pet-profile-form-link"
            onClick={() => setView('food')}>
            <span className="fw-bold">Food Needs</span>
            <span className="pet-profile-form-link-value">{foodSummary}</span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        <div
          className={`pet-profile-form-view ${view === 'food' ? '' : 'invisible'}`}>
          <div className="pet-profile-header">
            <button
              ref={backButtonRef}
              type="button"
              className="btn btn-sm btn-light btn-icon rounded-circle"
              aria-label="Back to Profile"
              onClick={() => setView('basics')}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <h2 className="dashboard-title">Food Needs</h2>
            {closeButton}
          </div>
          <div className="pet-profile-form-group">
            <PetSensitivitiesFields
              draft={draft.sensitivities}
              onChange={(sensitivities) =>
                updateDraft('sensitivities', sensitivities)
              }
            />
          </div>
          <PetDietNotesField
            value={draft.dietNotes}
            onChange={(dietNotes) => updateDraft('dietNotes', dietNotes)}
          />
        </div>
      </div>
      <div className="d-flex justify-content-end gap-2">
        <Button className="btn-light" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!hasChanges}>
          Save Profile
        </Button>
      </div>
    </form>
  );
};
