"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import ConvergenceChart from "@/components/ConvergenceChart";

import {
  runGradientDescent,
  type OptimizationResult,
} from "@/services/optimization";
import Link from "next/dist/client/link";

export default function Home() {
  const [initialX, setInitialX] = useState("4");
  const [learningRate, setLearningRate] = useState("0.15");
  const [maxIterations, setMaxIterations] = useState("30");

  const [result, setResult] =
    useState<OptimizationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await runGradientDescent({
        initial_x: Number(initialX),
        learning_rate: Number(learningRate),
        max_iterations: Number(maxIterations),
      });

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  const statusLabels = {
    converged: "Converged",
    diverged: "Diverged",
    max_iterations: "Iteration limit reached",
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">

      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/15 px-3 py-2 text-2xl font-bold text-blue-400">
              ∑
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Numera
              </h1>
              <p className="text-xs text-slate-400">
                Computational Mathematics Lab
              </p>
            </div>
          </div>

          <span className="text-xs text-slate-400">
            Version 0.1.0
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">
          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-400 uppercase">
            Numerical Optimization
          </p>

          <h2 className="text-3xl font-bold">
            Gradient Descent Laboratory
          </h2>

          <p className="mt-3 text-slate-400">
            Explore the convergence of gradient descent
            by adjusting its parameters.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">

          <section className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <h3 className="mb-6 text-lg font-semibold">
              Experiment parameters
            </h3>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <p className="mb-2 text-sm text-slate-400">
                  Objective function
                </p>

                <div className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-lg text-blue-300">
                  f(x) = x²
                </div>
              </div>

              <div>
                <label
                  htmlFor="initial-x"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Initial point
                </label>

                <input
                  id="initial-x"
                  type="number"
                  min="-10"
                  max="10"
                  step="any"
                  required
                  value={initialX}
                  onChange={(event) =>
                    setInitialX(event.target.value)
                  }
                  className="field"
                />
              </div>

              <div>
                <label
                  htmlFor="learning-rate"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Learning rate (α)
                </label>

                <input
                  id="learning-rate"
                  type="number"
                  min="0.001"
                  max="1.5"
                  step="any"
                  required
                  value={learningRate}
                  onChange={(event) =>
                    setLearningRate(event.target.value)
                  }
                  className="field"
                />

                <p className="mt-2 text-xs text-slate-500">
                  Controls the size of each optimization step.
                </p>
              </div>

              <div>
                <label
                  htmlFor="max-iterations"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Maximum iterations
                </label>

                <input
                  id="max-iterations"
                  type="number"
                  min="1"
                  max="1000"
                  step="1"
                  required
                  value={maxIterations}
                  onChange={(event) =>
                    setMaxIterations(event.target.value)
                  }
                  className="field"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Running..." : <Link
                  href={`/experiments?${new URLSearchParams({
                    initial_x: initialX,
                    learning_rate: learningRate,
                    max_iterations: maxIterations,
                  }).toString()}#new-experiment`}
                  className="block w-full rounded-lg border border-blue-500/40 px-4 py-3 text-center text-sm font-semibold text-blue-400 transition hover:bg-blue-500/10"
                >
                  Run and save these parameters
                </Link>}
              </button>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
                >
                  {error}
                </p>
              )}
            </form>

            <div className="mt-6 border-t border-slate-800 pt-5">
              <p className="mb-2 text-sm font-medium">
                Update rule
              </p>

              <p className="font-mono text-sm text-blue-300">
                xₙ₊₁ = xₙ − α · f&apos;(xₙ)
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Gradient tolerance: 10⁻⁶
              </p>
            </div>

          </section>

          <section className="min-w-0 space-y-6">

            {result ? (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    {
                      label: "Final x",
                      value: result.final_x.toExponential(4),
                    },
                    {
                      label: "Final loss",
                      value: result.final_loss.toExponential(4),
                    },
                    {
                      label: "Iterations",
                      value: result.iterations,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                    >
                      <p className="text-sm text-slate-400">
                        {item.label}
                      </p>

                      <p className="mt-2 font-mono text-xl font-bold">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        Convergence history
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        Objective function value per iteration
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        result.status === "converged"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : result.status === "diverged"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {statusLabels[result.status]}
                    </span>
                  </div>

                  <ConvergenceChart history={result.history} />

                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h3 className="mb-4 font-semibold">
                    Iteration history
                  </h3>

                  <div className="max-h-80 overflow-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="sticky top-0 bg-slate-900 text-slate-400">
                        <tr className="border-b border-slate-700">
                          <th className="px-3 py-3">Iteration</th>
                          <th className="px-3 py-3">x</th>
                          <th className="px-3 py-3">Loss</th>
                          <th className="px-3 py-3">Gradient</th>
                        </tr>
                      </thead>

                      <tbody className="font-mono text-xs">
                        {result.history.map((point) => (
                          <tr
                            key={point.iteration}
                            className="border-b border-slate-800 hover:bg-slate-800/50"
                          >
                            <td className="px-3 py-3">
                              {point.iteration}
                            </td>

                            <td className="px-3 py-3">
                              {point.x.toExponential(4)}
                            </td>

                            <td className="px-3 py-3">
                              {point.loss.toExponential(4)}
                            </td>

                            <td className="px-3 py-3">
                              {point.gradient.toExponential(4)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center">

                <div className="mb-5 rounded-2xl bg-blue-500/10 px-6 py-4 font-mono text-4xl text-blue-400">
                  ∇
                </div>

                <h3 className="text-xl font-semibold">
                  {loading
                    ? "Running experiment..."
                    : "No experiment results yet"}
                </h3>

                <p className="mt-3 max-w-sm text-sm text-slate-400">
                  Configure the optimization parameters
                  and run an experiment to view the
                  convergence history and results.
                </p>

              </div>
            )}

          </section>
        </div>

        <footer className="mt-12 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          Numera · Computational Mathematics & Data Science Lab
        </footer>

      </div>
    </main>
  );
}
