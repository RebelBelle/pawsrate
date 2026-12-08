import React, { useId } from 'react';

interface SegmentedControlProps<Value extends string> {
  label: string;
  options: { value: Value; label: React.ReactNode }[];
  required?: boolean;
  /** Small matches small buttons; the default matches form fields */
  size?: 'sm';
  value: Value;
  onChange: (value: Value) => void;
}

// Bootstrap's radio button group, so heights follow its buttons and fields.
export const SegmentedControl = <Value extends string>({
  label,
  options,
  required = false,
  size,
  value,
  onChange,
}: SegmentedControlProps<Value>) => {
  const name = useId();
  const groupClass = ['btn-group', 'segmented-control', size && 'btn-group-sm']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={groupClass} role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const id = `${name}-${option.value}`;
        return (
          <React.Fragment key={option.value}>
            <input
              type="radio"
              className="btn-check"
              id={id}
              name={name}
              value={option.value}
              checked={option.value === value}
              required={required}
              onChange={() => onChange(option.value)}
            />
            <label className="btn" htmlFor={id}>
              {option.label}
            </label>
          </React.Fragment>
        );
      })}
    </div>
  );
};
