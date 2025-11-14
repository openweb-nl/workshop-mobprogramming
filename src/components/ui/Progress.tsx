import React from 'react';
import { cn } from '../../lib/cn';

type Props = React.HTMLAttributes<HTMLDivElement> & {
  value: number; // 0..max
  max?: number;
};

export default function Progress({ value, max = 100, className, ...rest }: Props) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-foreground/10', className)}
      {...rest}
    >
      <div
        className="h-full bg-primary transition-[width] duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
