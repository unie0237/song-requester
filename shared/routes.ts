import { z } from 'zod';

export const api = {
  // We will implement the specific paths requested by the user manually in routes.ts
  // to ensure exact matching of requirements (/song vs /api/song)
  range: {
    method: 'GET' as const,
    path: '/range',
    responses: {
      200: z.object({ min: z.number(), max: z.number() }),
    },
  },
  help: {
    method: 'GET' as const,
    path: '/help',
    responses: {
      200: z.string(),
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
