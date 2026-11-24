import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const httpsUrl = z.url().refine((u) => u.startsWith('https://'), 'Debe ser https');
const item = z.object({ title: z.string(), text: z.string() });

// Todo el contenido editable vive en src/content/site/{es,en}.json
const site = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/site' }),
  schema: z.object({
    meta: z.object({ title: z.string(), description: z.string() }),
    a11y: z.object({ skip: z.string(), nav: z.string(), switchLang: z.string() }),
    nav: z.object({ services: z.string(), projects: z.string(), process: z.string(), faq: z.string(), contact: z.string() }),
    hero: z.object({
      eyebrow: z.string(),
      title: z.string(),
      subtitle: z.string(),
      cta: z.string(),
      proof: z.string(),
    }),
    services: z.object({ heading: z.string(), items: z.array(item.extend({ tags: z.array(z.string()) })) }),
    projects: z.object({ heading: z.string() }),
    terminal: z.object({ title: z.string(), role: z.string(), focus: z.string(), status: z.string() }),
    tagline: z.string(),
    steps: z.object({ heading: z.string(), items: z.array(item) }),
    faq: z.object({ heading: z.string(), items: z.array(z.object({ q: z.string(), a: z.string() })) }),
    contact: z.object({
      heading: z.string(),
      text: z.string(),
      cta: z.string(),
      email: z.email(),
      whatsapp: httpsUrl,
      linkedin: httpsUrl,
    }),
    privacy: z.object({
      title: z.string(),
      updated: z.string(),
      back: z.string(),
      sections: z.array(item),
    }),
    footer: z.object({ rights: z.string(), privacy: z.string() }),
  }),
});

// Un archivo .md por proyecto y por idioma en src/content/projects/
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    lang: z.enum(['es', 'en']),
    order: z.number().default(0),
    title: z.string(),
    summary: z.string(),
    stack: z.array(z.string()),
    link: httpsUrl.optional(),
  }),
});

export const collections = { site, projects };
