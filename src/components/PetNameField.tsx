import React from 'react';
import { FormField } from './FormField';

interface PetNameFieldProps {
  errorId?: string;
  value: string;
  onChange: (value: string) => void;
}

export const PetNameField: React.FC<PetNameFieldProps> = ({
  errorId,
  value,
  onChange,
}) => (
  <FormField
    id="pet-name"
    label="Pet Name"
    type="text"
    maxLength={40}
    required
    value={value}
    aria-describedby={errorId}
    aria-invalid={Boolean(errorId)}
    onChange={(event) => onChange(event.target.value)}
  />
);
