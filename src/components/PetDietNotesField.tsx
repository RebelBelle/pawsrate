import React from 'react';
import { FormField } from './FormField';

interface PetDietNotesFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export const PetDietNotesField: React.FC<PetDietNotesFieldProps> = ({
  value,
  onChange,
}) => (
  <FormField
    as="textarea"
    id="pet-diet-notes"
    label="Diet Notes"
    rows={3}
    placeholder="e.g. Two small meals a day"
    value={value}
    onChange={(event) => onChange(event.target.value)}
  />
);
