"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AUTH_COOKIE_NAME, createSessionToken } from "@/lib/auth";

export async function loginAction(_: { error?: string } | undefined, formData: FormData) {
  const submittedPassword = String(formData.get("password") ?? "");
  const expectedPassword = process.env.INTERNAL_ACCESS_PASSWORD;

  if (!expectedPassword) {
    redirect("/");
  }

  if (submittedPassword !== expectedPassword) {
    return { error: "Incorrect internal access password." };
  }

  const cookieStore = await cookies();
  const token = await createSessionToken();

  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12
  });

  redirect("/");
}
