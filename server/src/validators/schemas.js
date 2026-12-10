import { z } from 'zod';

const cleanText = (max) => z.string().trim().min(1).max(max);
export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(200),
}).strict();

export const leadSchema = z.object({
  name: cleanText(100),
  phone: z.string().regex(/^[0-9]{10}$/),
  email: z.union([z.string().trim().email().max(254), z.literal('')]).optional(),
  course: z.string().trim().max(160).optional(),
  profile: z.string().trim().max(100).optional(),
}).strict();

export const leadUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'closed']).optional(),
  notes: z.string().trim().max(2000).optional(),
}).strict().refine((value) => Object.keys(value).length > 0);

export const courseSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  title: cleanText(160),
  eyebrow: z.string().trim().max(100).optional(),
  duration: z.string().trim().max(100).optional(),
  mode: z.string().trim().max(100).optional(),
  fee: z.string().trim().max(100).optional(),
  description: z.string().trim().max(3000).optional(),
  skills: z.array(z.string().trim().max(200)).max(50).optional(),
  tools: z.array(z.string().trim().max(100)).max(50).optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
}).strict();
export const courseUpdateSchema = courseSchema.partial().strict().refine((value) => Object.keys(value).length > 0);
export const mongoIdSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) });

export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid request data.', errors: parsed.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })) });
    }
    req[source] = parsed.data;
    return next();
  };
}
