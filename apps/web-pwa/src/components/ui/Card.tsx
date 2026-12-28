import type { HTMLAttributes, ReactNode } from 'react';

export type CardProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
};

export function Card({ className, children, ...props }: CardProps) {
  const classes = ['ev-card', className].filter(Boolean).join(' ');
  return (
    <section className={classes} {...props}>
      {children}
    </section>
  );
}
