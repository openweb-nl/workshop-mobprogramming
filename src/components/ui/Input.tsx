import React from "react";
import { cn } from "../../lib/cn";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export default function Input({ className, invalid, ...rest }: Props) {
  return (
    <input
      className={cn(
        "w-full rounded-md border bg-background px-3 py-2 focus:outline-none focus-visible:ring-2 ring-primary",
        invalid ? "border-red-500" : "border-border",
        className
      )}
      {...rest}
    />
  );
}
