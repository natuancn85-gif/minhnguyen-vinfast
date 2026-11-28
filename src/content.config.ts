import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: z.object({
    name: z.string(),
    category: z.enum(['pin-roi', 'doi-pin']),
    price: z.number().optional(),
    salePrice: z.number().optional(),
    image: z.string(),
    gallery: z.array(z.string()).default([]),
    colors: z.array(z.object({ name: z.string(), hex: z.string(), image: z.string().optional(), images: z.array(z.string()).optional() })).default([]),
    frames360: z.string().optional(),
    frames360Hd: z.string().optional(),
    frameCount: z.number().optional(),
    license: z.boolean().default(true),
    range: z.string().optional(),
    maxSpeed: z.string().optional(),
    battery: z.string().optional(),
    motor: z.string().optional(),
    chargeTime: z.string().optional(),
    power: z.string().optional(),
    trunk: z.string().optional(),
    waterproof: z.string().optional(),
    seatHeight: z.string().optional(),
    highlight: z.string().optional(),
    bestseller: z.boolean().default(false),
    order: z.number().default(100),
    summary: z.string(),
    published: z.boolean().default(true),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    image: z.string(),
    summary: z.string(),
    category: z.array(z.string()).default(['Tin tức']),
    published: z.boolean().default(true),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    icon: z.string().default('⚡'),
    summary: z.string(),
    order: z.number().default(100),
  }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faqs' }),
  schema: z.object({
    question: z.string(),
    order: z.number().default(100),
  }),
});

const policies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/policies' }),
  schema: z.object({ title: z.string(), order: z.number().default(100) }),
});

export const collections = { products, news, services, faqs, policies };
