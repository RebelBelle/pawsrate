import React, { useId } from 'react';

interface SegmentedControlProps<Value extends string> {
  label: string;
  options: { value: Value; label: React.ReactNode }[];
  required?: boolean;
  value: Value;
  onChange: (value: Value) => void;
}

export const SegmentedControl = <Value extends string>({
  label,
  options,
  required = false,
  value,
  onChange,
}: SegmentedControlProps<Value>) => {
  const name = useId();

  return (
    <div className="segmented-control" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            className="visually-hidden"
            name={name}
            value={option.value}
            checked={option.value === value}
            required={required}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};
