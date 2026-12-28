import { useId, useState, type ButtonHTMLAttributes, type Ref } from 'react';

export interface SwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'role' | 'aria-checked' | 'onChange'
> {
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Accessible toggle switch using native button + role="switch" semantics.
 * Supports controlled (checked/onCheckedChange) and uncontrolled (defaultChecked) modes.
 */
export function Switch({
  label,
  description,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  id,
  className,
  onClick,
  ref,
  ...props
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const descriptionId = description !== undefined ? `${switchId}-desc` : undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const currentChecked = isControlled ? checked : uncontrolledChecked;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      return;
    }
    const next = !currentChecked;
    if (!isControlled) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
    onClick?.(event);
  };

  return (
    <div className="ev-choice-row ev-switch-row">
      <button
        ref={ref}
        id={switchId}
        type="button"
        role="switch"
        aria-checked={currentChecked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        disabled={disabled}
        onClick={handleClick}
        className={['ev-switch', className].filter(Boolean).join(' ')}
        {...props}
      >
        <span className="ev-switch-thumb" aria-hidden="true" />
      </button>
      <div className="ev-choice-text">
        <span id={labelId} className="ev-choice-label">
          {label}
        </span>
        {description !== undefined ? (
          <span id={descriptionId} className="ev-field-hint">
            {description}
          </span>
        ) : null}
      </div>
    </div>
  );
}
