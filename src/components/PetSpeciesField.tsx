import React from 'react';
import { SPECIES_LABELS, type Species } from '../utils/petProfile';
import { SegmentedControl } from './SegmentedControl';

interface PetSpeciesFieldProps {
  value: Species;
  onChange: (value: Species) => void;
}

const SPECIES_OPTIONS = (
  Object.entries(SPECIES_LABELS) as [Species, string][]
).map(([value, label]) => ({ value, label }));

export const PetSpeciesField: React.FC<PetSpeciesFieldProps> = ({
  value,
  onChange,
}) => (
  <div>
    <span className="form-label d-block">
      Species{' '}
      <span className="text-danger" aria-hidden="true">
        *
      </span>
    </span>
    <SegmentedControl
      label="Species"
      options={SPECIES_OPTIONS}
      required
      value={value}
      onChange={onChange}
    />
  </div>
);
