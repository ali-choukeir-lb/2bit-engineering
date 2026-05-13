import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email(),
  message: z.string().trim().min(10).max(5000),
});

export const serviceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only"),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(4000),
  features: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  order: z.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
});

const imageUrlField = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v.startsWith("/") || z.string().url().safeParse(v).success, {
    message: "Must be a URL or a path starting with /",
  })
  .optional()
  .nullable();

export const portfolioSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only"),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(400),
  description: z.string().trim().min(1).max(8000),
  process: z.string().trim().max(8000).optional().nullable(),
  imageUrl: imageUrlField,
  gallery: z
    .array(
      z.string().trim().max(500).refine(
        (v) => v.startsWith("/") || z.string().url().safeParse(v).success,
        { message: "Must be a URL or a path starting with /" },
      ),
    )
    .max(20)
    .default([]),
  tech: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  url: z.string().trim().url().max(500).optional().nullable(),
  order: z.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
});

export const tierSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "lowercase letters, numbers and dashes only"),
  name: z.string().trim().min(1).max(80),
  price: z.string().trim().min(1).max(40),
  cadence: z.string().trim().min(1).max(40),
  blurb: z.string().trim().min(1).max(600),
  features: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["NEW", "READ", "ARCHIVED"]),
});

const optionalUrl = z.union([z.string().trim().url().max(300), z.literal("")]);
const optionalEmail = z.union([z.string().trim().toLowerCase().email().max(200), z.literal("")]);

export const siteSettingsSchema = z.object({
  "contact.email": z.string().trim().toLowerCase().email().max(200),
  "contact.phone": z.string().trim().max(80),
  "contact.location": z.string().trim().max(120),
  "social.linkedin": optionalUrl,
  "social.instagram": optionalUrl,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "code must be 6 digits"),
  password: z.string().min(8).max(200),
});

export const verifyResendSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const broadcastSchema = z.object({
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(20000),
});

export const verifyCodeSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "code must be 6 digits"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type PortfolioInput = z.infer<typeof portfolioSchema>;
export type TierInput = z.infer<typeof tierSchema>;
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;
