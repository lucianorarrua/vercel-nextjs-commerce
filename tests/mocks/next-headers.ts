import { vi } from 'vitest';

/**
 * Mock for next/headers module
 * Used in unit and contract tests
 */

// Simple in-memory cookie store for testing
const cookieStore = new Map<string, string>();

export const cookies = vi.fn(async () => ({
  get: (name: string) => {
    const value = cookieStore.get(name);
    return value ? { value, name } : undefined;
  },
  set: (name: string, value: string) => {
    cookieStore.set(name, value);
  },
  delete: (name: string) => {
    cookieStore.delete(name);
  },
  has: (name: string) => cookieStore.has(name),
  getAll: () => {
    return Array.from(cookieStore.entries()).map(([name, value]) => ({ name, value }));
  },
  clear: () => {
    cookieStore.clear();
  }
}));

// Add helper to clear cookies between tests
export const clearMockCookies = () => {
  cookieStore.clear();
};
