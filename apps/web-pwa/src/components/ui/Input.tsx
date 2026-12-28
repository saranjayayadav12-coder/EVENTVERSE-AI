import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  hint,
  error,
  leadingIcon,
  trailingIcon,
  id,
  className,
  required,
  ref,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint !== undefined ? `${inputId}-hint` : undefined;
  const errorId = error !== undefined ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const controlClasses = [
    'ev-input-control',
    leadingIcon !== undefined ? 'ev-has-leading' : '',
    trailingIcon !== undefined ? 'ev-has-trailing' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="ev-field">
      <label className="ev-label" htmlFor={inputId}>
        <span>{label}</span>
        {required ? (
          <span className="ev-required" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>
      <div className="ev-input-wrapper">
        {leadingIcon !== undefined ? (
          <span className="ev-input-icon ev-input-icon-start" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          required={required}
          className={`ev-input ${controlClasses}`}
          aria-invalid={error !== undefined ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        {trailingIcon !== undefined ? (
          <span className="ev-input-icon ev-input-icon-end" aria-hidden="true">
            {trailingIcon}
          </span>
        ) : null}
      </div>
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
