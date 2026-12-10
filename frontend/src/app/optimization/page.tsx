import type { Metadata } from "next";

import { redirect } from "next/navigation";

import OptimizationForm from "@/components/OptimizationForm";
import { getCurrentUser } from "@/lib/auth";


export const metadata: Metadata = {
  title: "Advanced Optimization | Numera",
};


export default async function OptimizationPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">

      <div className="mx-auto max-w-4xl px-6 py-10">

        <header className="mb-8">

          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-400 uppercase">
            Computational Mathematics
          </p>

          <h1 className="text-3xl font-bold">
            Advanced Optimization Laboratory
          </h1>

          <p className="mt-3 text-slate-400">
            Investigate numerical optimization algorithms
            on multidimensional benchmark functions.
          </p>

        </header>

        <OptimizationForm />

        <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">

          <h2 className="font-semibold">
            Reproducible experiments
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            All algorithm parameters, numerical results,
            iteration histories and algorithm versions
            are saved to your research workspace.
          </p>

        </section>

      </div>
    </main>
  );
}