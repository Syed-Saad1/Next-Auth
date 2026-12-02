import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),

  email: z.string().trim().email("Invalid email address").toLowerCase(),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password is too long",
    ),
});
export const verifyOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),

  otp: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),
});
export const resendOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});
export const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password is too long",
    ),
});
export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});
export const resetPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),

  otp: z.string().regex(/^\d{6}$/, "Invalid OTP"),

  newPassword: registerSchema.shape.password,
});
export const updatePasswordSchema = z.object({
  currentPassword: loginSchema.shape.password,

  newPassword: registerSchema.shape.password,
});
