"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  registerAction,
  loginAction,
} from "@/app/auth/actions";

interface Props {
  mode: "login" | "register";
  registered?: boolean;
}

export default function AuthForm({
  mode,
  registered = false,
}: Props) {
  const isRegister = mode === "register";

  const [state, formAction, pending] = useActionState(
    isRegister ? registerAction : loginAction,
    { error: "" }
  );

  return (
    <main className="flex min-h-[calc(100vh-65px)] items-center justify-center bg-slate-950 px-5 py-12 text-slate-100">

      <div className="w-full max-w-md">

        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-3"
        >
          <span className="rounded-xl bg-blue-500/15 px-3 py-2 text-3xl font-bold text-blue-400">
            ∑
          </span>

          <span className="text-2xl font-bold">
            Numera
          </span>
        </Link>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">

          <h1 className="text-2xl font-bold">
            {isRegister
              ? "Create an account"
              : "Welcome back"}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {isRegister
              ? "Start your computational research journey."
              : "Sign in to your research workspace."}
          </p>

          {registered && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400"
            >
              Account created successfully. You can now sign in.
            </p>
          )}

          <form
            action={formAction}
            className="mt-7 space-y-5"
          >
            {isRegister && (
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Your full name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  required
                  className="field"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm text-slate-300"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
                required
                className="field"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm text-slate-300"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete={
                  isRegister
                    ? "new-password"
                    : "current-password"
                }
                placeholder="Enter your password"
                minLength={isRegister ? 12 : 1}
                maxLength={128}
                required
                className="field"
              />

              {isRegister && (
                <p className="mt-2 text-xs text-slate-400">
                  Use at least 12 characters.
                </p>
              )}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Confirm password
                </label>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  minLength={12}
                  maxLength={128}
                  required
                  className="field"
                />
              </div>
            )}

            {state.error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {state.error}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-800 pt-5 text-center text-sm text-slate-400">

            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-blue-400 hover:text-blue-300"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-blue-400 hover:text-blue-300"
                >
                  Register
                </Link>
              </>
            )}

          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Computational Mathematics & Data Science Lab
        </p>

      </div>
    </main>
  );
}
