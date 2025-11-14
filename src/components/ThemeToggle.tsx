"use client";
import { useState } from "react";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      if (typeof document === 'undefined') return false;
      return document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });

  function toggle() {
    try {
      const el = document.documentElement;
      const next = !isDark;
      setIsDark(next);
      el.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isDark}
      className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:brightness-95"
      title="Toggle theme"
    >
      <span className="i">{isDark ? "🌙" : "☀️"}</span>
      <span>{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}
