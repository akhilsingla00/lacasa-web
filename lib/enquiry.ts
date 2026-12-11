import { z } from "zod";

export const enquirySchema = z.object({
  kind: z.enum(["quote", "contact", "partner", "visit", "warranty"]),
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .transform((s) => s.replace(/[^\d+]/g, ""))
    .refine((s) => /^(\+?91)?[6-9]\d{9}$/.test(s) || /^\+\d{8,15}$/.test(s), "Please enter a valid mobile number"),
  email: z.union([z.literal(""), z.string().trim().email("Please check the email address")]).optional(),
  city: z.string().trim().max(80).optional(),
  customerType: z.enum(["homeowner", "builder", "architect", "installer", "dealer", "hotel", "other"]).optional(),
  company: z.string().trim().max(120).optional(),
  message: z.string().trim().max(3000).optional(),
  items: z
    .array(z.object({ id: z.string().max(64), name: z.string().max(200), qty: z.number().int().min(1).max(999) }))
    .max(50)
    .optional(),
  preferredDate: z.string().trim().max(40).optional(),
  timeSlot: z.string().trim().max(40).optional(),
  address: z.string().trim().max(500).optional(),
  productModel: z.string().trim().max(80).optional(),
  invoiceNo: z.string().trim().max(80).optional(),
  sourcePage: z.string().max(300).optional(),
  utm: z.string().max(300).optional(),
  // Honeypot: real people never fill this in.
  website: z.string().max(0).optional(),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryResult = { ok: true } | { ok: false; error: string; field?: string };
