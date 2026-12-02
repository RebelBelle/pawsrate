import React from 'react';
import { toDateString } from '../utils/date';
import type { AgeDraft, AgeUnit } from '../utils/petProfile';
import { Checkbox } from './Checkbox';
import { FormField } from './FormField';

interface PetAgeFieldsProps {
  draft: AgeDraft;
  errorId?: string;
  onChange: (draft: AgeDraft) => void;
}

export const PetAgeFields: React.FC<PetAgeFieldsProps> = ({
  draft,
  errorId,
  onChange,
}) => (
  <>
    {draft.isApproximate ? (
      <div className="row g-2 align-items-end">
        <div className="col">
          <FormField
            id="pet-age-amount"
            label="About How Old?"
            type="text"
            inputMode="numeric"
            value={draft.amount}
            aria-describedby={errorId}
            aria-invalid={Boolean(errorId)}
            onChange={(event) =>
              onChange({ ...draft, amount: event.target.value })
            }
          />
        </div>
        <div className="col">
          <FormField
            as="select"
            id="pet-age-unit"
            label="Age Unit"
            hideLabel
            value={draft.unit}
            onChange={(event) =>
              onChange({ ...draft, unit: event.target.value as AgeUnit })
            }>
            <option value="years">years</option>
            <option value="months">months</option>
          </FormField>
        </div>
      </div>
    ) : (
      <FormField
        id="pet-birthdate"
        label="Birthdate"
        type="date"
        max={toDateString(new Date())}
        value={draft.birthdate}
        aria-describedby={errorId}
        aria-invalid={Boolean(errorId)}
        onChange={(event) =>
          onChange({ ...draft, birthdate: event.target.value })
        }
      />
    )}
    <Checkbox
      id="pet-age-approximate"
      label="I don't know the exact date"
      checked={draft.isApproximate}
      onChange={(event) =>
        onChange({ ...draft, isApproximate: event.target.checked })
      }
    />
  </>
);
