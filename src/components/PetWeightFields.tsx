import React, { useRef } from 'react';
import {
  convertWeightDraft,
  type WeightDraft,
  type WeightUnit,
} from '../utils/petProfile';
import { FormField } from './FormField';
import { SegmentedControl } from './SegmentedControl';

interface PetWeightFieldsProps {
  draft: WeightDraft;
  errorId?: string;
  onChange: (draft: WeightDraft) => void;
}

const WEIGHT_UNITS: { value: WeightUnit; label: string }[] = [
  { value: 'lb', label: 'lb' },
  { value: 'kg', label: 'kg' },
];

export const PetWeightFields: React.FC<PetWeightFieldsProps> = ({
  draft,
  errorId,
  onChange,
}) => {
  // Convert from what was typed so switching back and forth never drifts.
  const typedDraft = useRef(draft);

  return (
    <div className="d-flex align-items-end gap-2">
      <FormField
        id="pet-weight-amount"
        label="Weight"
        type="text"
        inputMode="decimal"
        value={draft.amount}
        aria-describedby={errorId}
        aria-invalid={Boolean(errorId)}
        onChange={(event) => {
          typedDraft.current = { ...draft, amount: event.target.value };
          onChange(typedDraft.current);
        }}
      />
      <SegmentedControl
        label="Weight Unit"
        options={WEIGHT_UNITS}
        value={draft.unit}
        onChange={(unit) =>
          onChange(convertWeightDraft(typedDraft.current, unit))
        }
      />
    </div>
  );
};
