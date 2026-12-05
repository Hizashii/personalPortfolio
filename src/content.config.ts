import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
const projects=defineCollection({loader:glob({pattern:'*.md',base:'./src/content/projects'}),schema:({image})=>z.object({title:z.string(),slug:z.string(),order:z.number(),summary:z.string().max(200),role:z.string(),stack:z.array(z.string()),outcome:z.string(),cover:image().optional(),frames:z.array(image()).default([]),repo:z.url().optional(),live:z.url().optional(),problem:z.string(),approach:z.string(),results:z.string()})});
const experiments=defineCollection({loader:glob({pattern:'*.md',base:'./src/content/experiments'}),schema:z.object({title:z.string(),summary:z.string(),tags:z.array(z.string()),demo:z.string().optional(),link:z.url().optional(),order:z.number()})});
export const collections={projects,experiments};

