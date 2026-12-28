import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeTone =
  'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'stale' | 'ai';

const TONE_PREFIX: Record<BadgeTone, string> = {
  neutral: 'Note',
  primary: 'Active',
  info: 'Info',
  success: 'OK',
  warning: 'Warn',
  danger: 'Alert',
  stale: 'Stale',
  ai: 'AI',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
  showPrefix?: boolean;
  prefixLabel?: string;
}

/**
 * Status badge pairing semantic tokens with a textual prefix so meaning is
 * never communicated by colour alone.
 */
export function Badge({
  tone = 'info',
  children,
  showPrefix = true,
  prefixLabel,
  className,
  ...props
}: BadgeProps) {
  const classes = ['ev-badge', `ev-badge-${tone}`, className].filter(Boolean).join(' ');
  const prefix = prefixLabel ?? TONE_PREFIX[tone];

  return (
    <span className={classes} {...props}>
      {showPrefix ? <span aria-hidden="true">[{prefix}]</span> : null}
      <span>{children}</span>
    </span>
  );
}
