"use server";

import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isUniqueError } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { BD_PHONE, normalizePhone, passwordError } from "@/lib/validation";

type ProfileField = "name" | "phone";

export type ProfileState =
  | { ok?: false; errors?: Partial<Record<ProfileField, string>>; message?: string; values?: { name: string; phone: string } }
  | { ok: true; message: string; values: { name: string; phone: string } }
  | undefined;

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser([Role.CUSTOMER, Role.SELLER]);

  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const phone = normalizePhone(phoneRaw);
  const values = { name, phone: phoneRaw };

  const errors: Partial<Record<ProfileField, string>> = {};
  if (name.length < 2 || name.length > 60) errors.name = "Enter your full name (2–60 characters).";
  if (!BD_PHONE.test(phone)) errors.phone = "Enter an 11-digit mobile number, e.g. 01712345678.";
  if (Object.keys(errors).length) return { errors, values };

  const existing = await prisma.user.findFirst({
    where: { phone, NOT: { id: user.id } },
    select: { id: true },
  });
  if (existing) {
    return { errors: { phone: "This mobile number already belongs to another account." }, values };
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { name, phone },
    });
  } catch (e) {
    if (isUniqueError(e)) {
      return { errors: { phone: "This mobile number already belongs to another account." }, values };
    }
    throw e;
  }

  revalidatePath("/account");
  revalidatePath("/", "layout");
  return { ok: true, message: "Your profile has been updated.", values: { name, phone } };
}

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export type PasswordState =
  | { ok?: false; errors?: Partial<Record<PasswordField, string>>; message?: string }
  | { ok: true; phone: string; message: string }
  | undefined;

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const user = await requireUser([Role.CUSTOMER, Role.SELLER]);

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const errors: Partial<Record<PasswordField, string>> = {};
  if (!currentPassword) errors.currentPassword = "Enter your current password.";
  const pwErr = passwordError(newPassword);
  if (pwErr) errors.newPassword = pwErr;
  if (confirmPassword !== newPassword) errors.confirmPassword = "Passwords do not match.";
  if (Object.keys(errors).length) return { errors };

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { phone: true, passwordHash: true },
  });
  if (!record || !(await bcrypt.compare(currentPassword, record.passwordHash))) {
    return { errors: { currentPassword: "Current password is incorrect." } };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(newPassword, 10),
      passwordChangedAt: new Date(),
    },
  });

  revalidatePath("/account");
  return {
    ok: true,
    phone: record.phone,
    message: "Password changed. Other devices have been logged out.",
  };
}