import { useId, type InputHTMLAttributes } from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint !== undefined ? `${inputId}-hint` : undefined;
  const errorId = error !== undefined ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const inputClasses = ['ev-input', className].filter(Boolean).join(' ');

  return (
    <div className="ev-field">
      <label className="ev-label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className={inputClasses}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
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
