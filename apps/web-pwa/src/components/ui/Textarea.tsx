import { useId, useState, type ChangeEvent, type Ref, type TextareaHTMLAttributes } from 'react';

export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string;
  resize?: TextareaResize;
  showCount?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({
  label,
  hint,
  error,
  resize = 'vertical',
  showCount = false,
  maxLength,
  value,
  defaultValue,
  onChange,
  id,
  className,
  required,
  rows = 4,
  ref,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hintId = hint !== undefined ? `${textareaId}-hint` : undefined;
  const errorId = error !== undefined ? `${textareaId}-error` : undefined;
  const countId = showCount ? `${textareaId}-count` : undefined;
  const describedBy = [hintId, errorId, countId].filter(Boolean).join(' ') || undefined;

  const [uncontrolledLength, setUncontrolledLength] = useState<number>(() =>
    typeof defaultValue === 'string' ? defaultValue.length : 0,
  );

  const currentLength = typeof value === 'string' ? value.length : uncontrolledLength;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) {
      setUncontrolledLength(event.target.value.length);
    }
    onChange?.(event);
  };

  const classes = ['ev-input', 'ev-textarea', `ev-resize-${resize}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="ev-field">
      <div className="ev-field-header">
        <label className="ev-label" htmlFor={textareaId}>
          <span>{label}</span>
          {required ? (
            <span className="ev-required" aria-hidden="true">
              {' '}
              *
            </span>
          ) : null}
        </label>
        {showCount ? (
          <span id={countId} className="ev-field-count ev-tabular-nums">
            {maxLength !== undefined ? `${currentLength}/${maxLength}` : `${currentLength}`}
          </span>
        ) : null}
      </div>
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        required={required}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        className={classes}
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
