import React from 'react';
import { cn } from '../../lib/cn';

type Variant = 'default' | 'primary' | 'outline';

type Props = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: Variant;
  asChild?: boolean;
};

export default function Badge({ className, variant = 'default', children, ...rest }: Props) {
  const base = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs';
  const variants: Record<Variant, string> = {
    default: 'bg-foreground/10 text-foreground',
    primary: 'bg-primary/10 text-primary',
    outline: 'border border-border text-foreground',
  };
  return (
    <span className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </span>
  );
}
