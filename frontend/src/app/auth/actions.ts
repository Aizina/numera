"use server";

import { redirect } from "next/navigation";

import {
  authFetch,
  saveSession,
  getSessionToken,
  clearSession,
} from "@/lib/auth";

interface AuthState {
  error: string;
}

interface LoginResponse {
  access_token: string;
  expires_in: number;
}

async function getErrorMessage(
  response: Response
): Promise<string> {
  const data = await response.json().catch(() => null);

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  if (response.status === 422) {
    return "Please check your input and try again.";
  }

  return "An unexpected error occurred.";
}

export async function registerAction(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = String(
    formData.get("name") ?? ""
  ).trim();

  const email = String(
    formData.get("email") ?? ""
  ).trim();

  const password = String(
    formData.get("password") ?? ""
  );

  const confirmPassword = String(
    formData.get("confirmPassword") ?? ""
  );

  if (name.length < 2) {
    return { error: "Please enter your full name." };
  }

  if (password.length < 12) {
    return {
      error: "Password must contain at least 12 characters.",
    };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  try {
    const response = await authFetch("/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    if (!response.ok) {
      return {
        error: await getErrorMessage(response),
      };
    }
  } catch {
    return {
      error: "Unable to connect to the server.",
    };
  }

  redirect("/login?registered=1");
}

export async function loginAction(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(
    formData.get("email") ?? ""
  ).trim();

  const password = String(
    formData.get("password") ?? ""
  );

  try {
    const response = await authFetch("/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (!response.ok) {
      return {
        error: await getErrorMessage(response),
      };
    }

    const data: LoginResponse = await response.json();

    await saveSession(
      data.access_token,
      data.expires_in
    );
  } catch {
    return {
      error: "Unable to connect to the server.",
    };
  }

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const token = await getSessionToken();

  if (token) {
    try {
      const response = await authFetch("/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok && response.status !== 401) {
        console.error("Session revocation failed.");
      }
    } catch {
      console.error("Authentication server unavailable.");
    }
  }

  await clearSession();

  redirect("/login");
}
