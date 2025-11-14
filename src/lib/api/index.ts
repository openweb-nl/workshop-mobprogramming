export * from './types';
export type { ApiClient } from './client';
import { mockApi } from './adapters/mock';

// In the future we can import an http adapter and switch based on env.
// For now, only mock is implemented. The switch is added to keep the swap low‑diff.
const mode = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_MODE) || 'mock';

// eslint-disable-next-line @typescript-eslint/consistent-type-assertions
export const api = (() => {
  switch (mode) {
    case 'mock':
    default:
      return mockApi;
  }
})();
