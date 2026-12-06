import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/auth/actions";

export const metadata: Metadata = {
  title: "Dashboard | Numera",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const memberSince = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(user.created_at));

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">

      <div className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8 flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-blue-400 uppercase">
              Research workspace
            </p>

            <h1 className="text-3xl font-bold">
              Welcome, {user.name}
            </h1>

            <p className="mt-3 text-slate-400">
              Manage your profile and start a
              computational experiment.
            </p>
          </div>

          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-slate-700 px-5 py-3 text-sm transition hover:bg-slate-800"
            >
              Sign out
            </button>
          </form>
        </div>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="mb-5 text-lg font-semibold">
            Your profile
          </h2>

          <div className="flex flex-wrap items-center gap-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-500/15 text-2xl font-bold text-blue-400">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="break-words text-xl font-semibold">
                {user.name}
              </p>

              <p className="break-all text-sm text-slate-400">
                {user.email}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Member since {memberSince}
              </p>
            </div>

          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 text-3xl text-blue-400">
              ∇
            </div>

            <h2 className="text-lg font-semibold">
              Numerical Optimization
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Run gradient descent experiments and
              investigate algorithm convergence.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              Open laboratory
            </Link>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <div className="mb-4 text-3xl text-blue-400">
              Σ
            </div>

            <h2 className="text-lg font-semibold">
              Saved experiments
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Manage your saved experiments, review optimization
              results and reproduce previous computations.
            </p>

            <Link
              href="/experiments"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              View experiments
            </Link>

          </section>

        </div>
      </div>
    </main>
  );
}
