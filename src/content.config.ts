import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
const journal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/journal' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1), summary: z.string().min(1),
    published_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    tags: z.array(z.string()).optional(), language: z.string(),
    canonical_url: z.string().url(),
    keryx_material_id: z.string().regex(/^[a-f0-9]{64}$/),
    keryx_version_hash: z.string().regex(/^[a-f0-9]{64}$/),
  }).strict(),
});
export const collections = { journal };
