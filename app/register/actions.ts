"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { BD_PHONE, EMAIL, normalizePhone, passwordError } from "@/lib/validation";

type Field = "name" | "phone" | "email" | "password" | "confirmPassword";

export type RegisterState =
  | { ok?: false; errors?: Partial<Record<Field, string>>; message?: string; values?: Record<string, string> }
  | { ok: true; phone: string }
  | undefined;

// Public sign-up always creates a CUSTOMER. Sellers and admins are set by an admin.
export async function register(_prev: RegisterState, formData: FormData): Promise<RegisterState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  // Echo typed values (not the passwords): React 19 resets the form after each action.
  const values = { name, phone: String(formData.get("phone") ?? ""), email };

  const errors: Partial<Record<Field, string>> = {};
  if (name.length < 2) errors.name = "Enter your name.";
  if (!BD_PHONE.test(phone)) errors.phone = "Enter an 11-digit mobile number, e.g. 01712345678.";
  if (!email || !EMAIL.test(email)) errors.email = "Enter a valid email address.";
  const pwErr = passwordError(password);
  if (pwErr) errors.password = pwErr;
  if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match.";
  if (Object.keys(errors).length) return { errors, values };

  const existing = await prisma.user.findFirst({
    where: { OR: [{ phone }, { email }] },
    select: { phone: true },
  });
  if (existing) {
    return existing.phone === phone
      ? { errors: { phone: "This phone number already has an account." }, values }
      : { errors: { email: "This email already has an account." }, values };
  }

  await prisma.user.create({
    data: { name, phone, email, passwordHash: await bcrypt.hash(password, 10) },
  });
  return { ok: true, phone };
}