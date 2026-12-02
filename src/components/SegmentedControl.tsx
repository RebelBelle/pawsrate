import React from 'react';

interface SegmentedControlProps<Value extends string> {
  label: string;
  options: { value: Value; label: React.ReactNode }[];
  value: Value;
  onChange: (value: Value) => void;
}

export const SegmentedControl = <Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) => (
  <div className="segmented-control" role="group" aria-label={label}>
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}>
        {option.label}
      </button>
    ))}
  </div>
);
