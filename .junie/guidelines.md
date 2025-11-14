Project: mob (Next.js 16 + React 19 + TypeScript)

This document captures project-specific guidance for building, linting, testing, and contributing effectively.

1. Build and Configuration Instructions

- Package manager: The repo contains `pnpm-lock.yaml`. Prefer pnpm.
  - Install: `corepack enable && corepack prepare pnpm@latest --activate` (if pnpm not available).
  - Install deps: `pnpm install`.
- Development server:
  - `pnpm dev` starts Next.js in development at http://localhost:3000.
  - Hot reload is enabled; edit `src/app/page.tsx` (or any page) to see changes.
- Production build:
  - `pnpm build` performs the Next.js production build.
  - `pnpm start` serves the built app.
- TypeScript:
  - TS config: `tsconfig.json` (standard Next.js TS setup). Next.js runs type-checks during `next build`.
  - If you need a quick type-only check: `pnpm exec tsc --noEmit`.
- ESLint:
  - Config is in `eslint.config.mjs`, based on `eslint-config-next` core web vitals + TypeScript.
  - Run: `pnpm lint`.
  - The config explicitly ignores build artifacts: `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- Next.js config:
  - `next.config.ts` is present; if you introduce custom webpack config or experimental flags, prefer typed config in this file.

2. Testing Information

This project intentionally avoids a heavyweight test framework. Use Node.js’ built‑in test runner for quick unit tests; it requires no extra dependencies and works well for utility logic. Keep app/React component tests in a separate effort (e.g., Playwright, Vitest, or Jest + React Testing Library) only if needed.

- Prerequisites:
  - Use Node.js ≥ 20 (the repo uses `@types/node@^20`). Node 20+ includes the built‑in test runner.
- Running tests:
  - Execute all tests: `node --test` (from the project root).
  - Filter by name: `node --test --test-name-pattern "pattern"`.
  - Run a single file: `node --test path/to/file.test.js`.
- Test file conventions:
  - Place tests under `tests/` or co-locate with source files.
  - Use `.test.js` or `.test.mjs` for Node’s default ESM support in Next.js projects.
  - For TypeScript tests, prefer `.test.ts` only if you add a loader/ts-node; by default, stick to JS for zero-config.
- Example: adding and running a simple test
  - Create `tests/smoke.test.js` with the following content:
    ```js
    import test from 'node:test';
    import assert from 'node:assert/strict';

    test('math works', () => {
      assert.equal(1 + 1, 2);
    });
    ```
  - Run it: `node --test`.
  - Expected: 1 passing test, exit code 0.
- Guidelines for adding new tests:
  - Prefer pure functions/utilities for Node-runner tests.
  - Avoid importing Next/React in Node’s runner unless you mock/guard SSR-only modules.
  - For component tests, consider introducing Vitest + React Testing Library or Playwright; keep that as an opt-in (separate PR) to avoid expanding core dev dependencies.

Developer toggles and mock scenario flags (mock phase):
- The mock API adapter supports a few flags to simulate latency and errors and to seed data deterministically.
  - Query params in the browser (dev only):
    - `?latency=300` → adds 300ms artificial delay to API calls.
    - `?error=events` or `?error=subscriptions` → forces errors for that domain.
  - Env vars (at build/runtime) provide defaults if query isn’t set:
    - `NEXT_PUBLIC_MOCK_LATENCY=200`
    - `NEXT_PUBLIC_MOCK_ERROR=events|subscriptions`
- Mock storage persists to localStorage (`mob_mock_store_v1`) in the browser; clear it to reset.
- API adapter selection is future-proofed via `NEXT_PUBLIC_API_MODE=mock|http` (currently only `mock` is implemented).

 Tailwind and Dark Mode (implemented, dark by default):
- Tailwind is enabled with `darkMode: 'class'` and semantic color tokens wired through CSS variables.
  - Config: `tailwind.config.ts` with `content: ['./src/**/*.{ts,tsx,mdx}']`.
  - PostCSS: `postcss.config.mjs` set up with `tailwindcss` and `autoprefixer`.
  - Global CSS: `src/app/globals.css` imports `@tailwind base; @tailwind components; @tailwind utilities;` and defines light/dark CSS variables.
- Theme initialization (SSR-safe): A small inline script in `src/app/layout.tsx` sets the initial theme on `<html>` before hydration to avoid FOUC. Dark mode is the default; the script applies `class="dark"` unless the user explicitly saved `'light'` in localStorage.
- Theme toggle: A header toggle (`src/components/ThemeToggle.tsx`) switches the `dark` class on `<html>` and persists the choice in `localStorage` under `theme` (`'light'|'dark'`). The default on first visit is dark.
- Usage in components: Prefer semantic classes `bg-background text-foreground border-border bg-primary` etc., rather than hard-coded colors.

3. Additional Development Information

- Code style:
  - Follow ESLint rules enforced by `eslint-config-next` and the repository’s `eslint.config.mjs`.
  - Use TypeScript for application code (existing source is TS). Keep `.tsx` for React components.
  - Prefer module-relative imports supported by Next.js. Avoid custom TS path aliases unless justified and added to both `tsconfig.json` and `next.config.ts` as needed.
- Directory conventions (Next.js App Router):
  - Pages live under `src/app/**`. Static assets in `public/`.
  - Fonts are managed via `next/font` (Geist) per README.
- Lint/type gates in CI:
  - Suggested command set for a CI job:
    - `pnpm install --frozen-lockfile`
    - `pnpm lint`
    - `pnpm exec tsc --noEmit`
    - `node --test` (if tests exist)
- Debugging tips:
  - Use `NEXT_TELEMETRY_DISABLED=1` in CI for noise-free logs.
  - For inspecting the production bundle locally: `ANALYZE=true pnpm build` if you later add bundle analyzer.
  - Ensure environment variables consumed by Next.js are prefixed with `NEXT_PUBLIC_` for client-side exposure.

Verification Notes (performed while writing this document):
- A smoke test using Node’s built-in test runner was created under `tests/` and executed successfully with `node --test`, then removed to keep the repo clean. These instructions reflect the exact process.

4. UI/UX and Styling Guidelines (Responsive + Tailwind + Dark Mode)

- Responsiveness
  - Build mobile‑first; progressively enhance for larger breakpoints. Tailwind’s defaults are sufficient (`sm`, `md`, `lg`, `xl`, `2xl`).
  - Constrain readable content using a center container pattern (e.g., `mx-auto max-w-prose` for articles or `max-w-7xl` for app shells) and apply consistent side padding (`px-4 sm:px-6 lg:px-8`).
  - Prefer flexible layout primitives: CSS grid + flexbox (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, `flex flex-wrap gap-x-4 gap-y-6`). Avoid hardcoded pixel widths where possible; rely on spacing scales.

- Tailwind usage
  - We use Tailwind for styling (utility‑first). Componentize repeating class clusters into small UI primitives (e.g., `Button`, `Card`) to keep pages readable.
  - If Tailwind isn’t set up yet, suggested minimal setup (documentation only; do not commit unless explicitly requested):
    1. `pnpm add -D tailwindcss postcss autoprefixer` and `pnpm exec tailwindcss init -p`.
    2. Configure `tailwind.config.{js,ts}`:
       - `content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"]`
       - `darkMode: 'class'` (required: we always ship a dark mode variant).
       - `theme.extend.colors` with our palette (see palette below) and semantic aliases.
    3. Add `@tailwind base; @tailwind components; @tailwind utilities;` to the global stylesheet (e.g., `src/app/globals.css`).
    4. Ensure the global stylesheet is imported in `src/app/layout.tsx`.
  - Purge/Content paths must include `src/**/*.{ts,tsx,mdx}` to keep production CSS small.

- Design language: modern, colorful, flat (2025)
  - Visual tone: brighter accents, flat surfaces, generous whitespace, minimal elevation. Prefer color and motion‑safe transitions over heavy shadows.
  - Components: rounded corners (`rounded-lg` default; `rounded-full` for chips/avatars). Use `hover:brightness-95` or `hover:bg-foreground/5` for feedback.
  - Palette (semantic tokens via CSS variables). We map all UI to semantic aliases for easy theming:
    - Light tokens now:
      - `--color-bg: #F7F7FA` (near‑white, cool tint)
      - `--color-fg: #0F172A` (slate‑900)
      - `--color-muted: #E5E7EB` (gray‑200 surfaces)
      - `--color-border: #E2E8F0` (slate‑200 dividers)
      - `--color-primary: #6366F1` (indigo‑500)
    - Dark tokens now:
      - `--color-bg: #0B1020` (deep navy)
      - `--color-fg: #F8FAFC` (slate‑50)
      - `--color-muted: #334155` (slate‑700 surfaces)
      - `--color-border: #1F2937` (gray‑800)
      - `--color-primary: #A78BFA` (violet‑400)
  - Tailwind semantic aliases remain the same; prefer `bg-background text-foreground border-border bg-primary` in components.
  - Global CSS variables updated in `src/app/globals.css`; dark mode remains `class`‑based and SSR‑safe per `layout.tsx`.
  - Usage in components:
    - Background/text: `className="bg-background text-foreground"`
    - Borders/surfaces: `border border-border bg-[color:var(--color-bg)]`
    - Primary actions: `bg-primary text-background hover:brightness-95`

- Dark mode: always include
  - Strategy: use Tailwind’s `darkMode: 'class'` and toggle the `dark` class on the `<html>` element. This avoids SSR mismatch issues compared to `media`.
  - SSR note (Next.js App Router): to avoid a flash of incorrect theme, set the initial class server‑side. Common approaches:
    - Add a tiny inline script in `layout.tsx` that reads `localStorage` or `prefers-color-scheme` and sets `document.documentElement.classList` before hydration.
    - Alternatively, use `next-themes` (`ThemeProvider`) which handles SSR/class toggling; add `suppressHydrationWarning` to the `<html>` tag as needed.
  - Required: every new component or screen must include dark variants. Validate with both system light/dark and manual toggle.

- Accessibility and UX
  - Maintain WCAG AA contrast for body text and interactive states in both themes. Verify focus states: use `focus-visible:outline` patterns and clear high‑contrast rings (e.g., `focus-visible:ring-2 ring-primary`).
  - Respect reduced motion: gate large animations behind `motion-safe:` utilities; provide sensible `transition` defaults (`transition-colors duration-200`).
  - Hit targets: minimum 40px touch targets on mobile (`min-h-10 px-4`).

- Performance and best practices
  - Use `next/image` with responsive sizes; avoid large hero images on mobile.
  - Keep class names deterministic; prefer semantic aliases (e.g., `bg-background`) over hardcoded hex values in components.
  - Verify purge/content paths after adding new directories to ensure unused CSS is removed in production.

- Quick implementation checklist
  - [ ] Layouts adapt at `sm`, `md`, `lg` breakpoints without horizontal scroll.
  - [ ] All screens have dark mode coverage; no unreadable text on dark backgrounds.
  - [ ] Focus, hover, and disabled states are visible in both themes.
  - [ ] No CLS from late theme switching; initial theme applied before hydration.
  - [ ] Lighthouse color‑contrast and best‑practices pass in both light and dark.
