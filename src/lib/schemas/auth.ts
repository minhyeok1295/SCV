import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email is required")
  .email("Enter a valid email");

/** POST /api/auth/login — password required but not length-checked (existing accounts). */
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

/** POST /api/auth/register — enforce a minimum password strength on signup. */
export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(200, "Password is too long"),
  displayName: z.string().trim().max(80, "Display name is too long").optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

// Client form schemas mirror the API so client and server agree on the rules.
export const loginFormSchema = loginSchema;
export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const registerFormSchema = registerSchema;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
