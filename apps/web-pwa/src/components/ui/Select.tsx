import { useId, type Ref, type SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: ReadonlyArray<SelectOption>;
  placeholder?: string;
  hint?: string;
  error?: string;
  ref?: Ref<HTMLSelectElement>;
}

export function Select({
  label,
  options,
  placeholder,
  hint,
  error,
  id,
  className,
  required,
  defaultValue,
  value,
  ref,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint !== undefined ? `${selectId}-hint` : undefined;
  const errorId = error !== undefined ? `${selectId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const classes = ['ev-input', 'ev-select', className].filter(Boolean).join(' ');

  const resolvedDefaultValue =
    value === undefined && defaultValue === undefined && placeholder !== undefined
      ? ''
      : defaultValue;

  return (
    <div className="ev-field">
      <label className="ev-label" htmlFor={selectId}>
        <span>{label}</span>
        {required ? (
          <span className="ev-required" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>
      <select
        ref={ref}
        id={selectId}
        required={required}
        value={value}
        defaultValue={resolvedDefaultValue}
        className={classes}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {placeholder !== undefined ? (
          <option value="" disabled={required}>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {hint !== undefined ? (
        <span id={hintId} className="ev-field-hint">
          {hint}
        </span>
      ) : null}
      {error !== undefined ? (
        <span id={errorId} className="ev-field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
