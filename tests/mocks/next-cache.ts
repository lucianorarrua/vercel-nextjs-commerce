import { vi } from 'vitest';

/**
 * Mock for next/cache module
 * Used in unit and contract tests
 */

export const revalidateTag = vi.fn();
export const unstable_cacheTag = vi.fn();
export const revalidatePath = vi.fn();
