"use client";
import { cn } from "../../lib/cn";
import React from "react";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export default function Button({
  className,
  variant = "primary",
  size = "md",
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 ring-primary disabled:opacity-70";
  const sizes: Record<Size, string> = {
    sm: "text-sm px-2.5 py-1.5 min-h-9",
    md: "text-sm px-3 py-2 min-h-10",
    lg: "text-base px-4 py-2.5 min-h-11",
  };
  const variants: Record<Variant, string> = {
    primary: "bg-primary text-background hover:brightness-95",
    outline: "border border-border bg-background hover:bg-foreground/5",
    ghost: "bg-transparent hover:bg-foreground/5",
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} {...rest} />
  );
}
