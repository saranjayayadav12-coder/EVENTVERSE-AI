import { useEffect, useId, useRef, type InputHTMLAttributes, type Ref } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  error?: string;
  indeterminate?: boolean;
  ref?: Ref<HTMLInputElement>;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref && typeof ref === 'object') {
    ref.current = value;
  }
}

export function Checkbox({
  label,
  description,
  error,
  indeterminate = false,
  id,
  className,
  ref,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const descriptionId = description !== undefined ? `${checkboxId}-desc` : undefined;
  const errorId = error !== undefined ? `${checkboxId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;
  const localRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (localRef.current !== null) {
      localRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const setRefs = (node: HTMLInputElement | null) => {
    localRef.current = node;
    assignRef(ref, node);
  };

  return (
    <div className="ev-field">
      <div className="ev-choice-row">
        <input
          ref={setRefs}
          id={checkboxId}
          type="checkbox"
          className={['ev-checkbox', className].filter(Boolean).join(' ')}
          aria-invalid={error !== undefined ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        <div className="ev-choice-text">
          <label className="ev-choice-label" htmlFor={checkboxId}>
            {label}
          </label>
          {description !== undefined ? (
            <span id={descriptionId} className="ev-field-hint">
              {description}
            </span>
          ) : null}
        </div>
      </div>
      {error !== undefined ? (
        <span id={errorId} className="ev-field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
