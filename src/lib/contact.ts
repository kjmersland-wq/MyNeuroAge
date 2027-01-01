import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(255).email(),
  message: z.string().trim().min(10).max(3000),
  // Hidden from people. Automated senders tend to fill every field.
  extra: z.string().max(200),
});
export type ContactMessage = z.infer<typeof contactSchema>;
