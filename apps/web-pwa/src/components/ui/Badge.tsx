import type { ReactNode } from 'react';

export type BadgeTone = 'info' | 'success' | 'warning' | 'danger';

const TONE_PREFIX: Record<BadgeTone, string> = {
  info: 'Info',
  success: 'OK',
  warning: 'Warn',
  danger: 'Alert',
};

export type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
  showPrefix?: boolean;
};

/**
 * Status badge that pairs colour with a textual prefix so meaning is never
 * communicated by colour alone.
 */
export function Badge({ tone = 'info', children, showPrefix = true }: BadgeProps) {
  return (
    <span className={`ev-badge ev-badge-${tone}`}>
      {showPrefix ? <span aria-hidden="true">[{TONE_PREFIX[tone]}]</span> : null}
      <span>{children}</span>
    </span>
  );
}
