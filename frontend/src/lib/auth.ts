import "server-only";

import { cookies } from "next/headers";

const API_URL =
  process.env.API_URL ?? "http://127.0.0.1:8000";

const SESSION_COOKIE = "numera_session";

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export function authFetch(
  path: string,
  options: RequestInit = {}
) {
  return fetch(`${API_URL}/api/auth${path}`, {
    ...options,
    cache: "no-store",
  });
}

export async function saveSession(
  token: string,
  expiresIn: number
) {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: expiresIn,
    path: "/",
  });
}

export async function getSessionToken() {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE)?.value;
}

export async function clearSession() {
  const cookieStore = await cookies();

  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<User | null> {
  const token = await getSessionToken();

  if (!token) {
    return null;
  }

  const response = await authFetch("/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to load user profile.");
  }

  return response.json();
}
