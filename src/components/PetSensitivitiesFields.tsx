import React from 'react';
import { COMMON_SENSITIVITIES } from '../data/sensitivities';
import { addSensitivity, type SensitivitiesDraft } from '../utils/petProfile';
import { isComposingText } from '../utils/keyboard';
import { Button } from './Button';
import { FormField } from './FormField';

interface PetSensitivitiesFieldsProps {
  draft: SensitivitiesDraft;
  onChange: (draft: SensitivitiesDraft) => void;
}

export const PetSensitivitiesFields: React.FC<PetSensitivitiesFieldsProps> = ({
  draft,
  onChange,
}) => {
  const options = draft.items.reduce<string[]>(addSensitivity, [
    ...COMMON_SENSITIVITIES,
  ]);

  const handleToggle = (item: string) =>
    onChange({
      ...draft,
      items: draft.items.includes(item)
        ? draft.items.filter((current) => current !== item)
        : [...draft.items, item],
    });

  const handleAdd = () =>
    onChange({
      items: addSensitivity(draft.items, draft.pending),
      pending: '',
    });

  return (
    <>
      <fieldset>
        <legend className="form-label fs-6">Known Sensitivities</legend>
        <div className="d-flex flex-wrap gap-2">
          {options.map((item) => (
            <label key={item} className="choice-chip">
              <input
                type="checkbox"
                className="visually-hidden"
                checked={draft.items.includes(item)}
                onChange={() => handleToggle(item)}
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="d-flex align-items-center gap-2">
        <FormField
          id="pet-sensitivity-custom"
          label="Another Sensitivity"
          hideLabel
          type="text"
          maxLength={40}
          placeholder="Another sensitivity"
          value={draft.pending}
          onChange={(event) =>
            onChange({ ...draft, pending: event.target.value })
          }
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || !draft.pending.trim()) return;
            if (isComposingText(event)) return;
            event.preventDefault();
            handleAdd();
          }}
        />
        <Button
          size="sm"
          className="btn-light"
          disabled={!draft.pending.trim()}
          onClick={handleAdd}>
          Add
        </Button>
      </div>
    </>
  );
};
