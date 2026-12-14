
import type { Metadata } from "next";
import Link from "next/link";

import { getExperiments } from "@/lib/experiments";

import {
  createExperimentAction,
} from "@/app/experiments/actions";


export const metadata: Metadata = {
  title: "My experiments | Numera",
};


type SearchParams = Record<
  string,
  string | string[] | undefined
>;


interface Props {
  searchParams: Promise<SearchParams>;
}


const PAGE_SIZE = 20;


function single(
  value: string | string[] | undefined
): string {
  return typeof value === "string"
    ? value
    : "";
}


function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}


function statusClass(status: string) {
  if (status === "converged") {
    return "text-emerald-400";
  }

  if (status === "diverged") {
    return "text-red-400";
  }

  return "text-amber-400";
}


export default async function ExperimentsPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const q = single(params.q).slice(0, 120);

  const rawStatus = single(params.status);

  const status = [
    "converged",
    "diverged",
    "max_iterations",
    "stalled",
  ].includes(rawStatus)
    ? rawStatus
    : "";

  const rawSort = single(params.sort);

  const sort = [
    "newest",
    "oldest",
    "name",
    "loss",
  ].includes(rawSort)
    ? rawSort
    : "newest";

  const rawPage = Number(
    single(params.page) || "1"
  );

  const page =
    Number.isSafeInteger(rawPage) &&
    rawPage >= 1 &&
    rawPage <= 100000
      ? rawPage
      : 1;

  const error = single(params.error);

  const query = new URLSearchParams({
    q,
    sort,
    limit: String(PAGE_SIZE),
    offset: String((page - 1) * PAGE_SIZE),
  });

  if (status) {
    query.set("status", status);
  }

  const data = await getExperiments(query);

  const totalPages = Math.max(
    1,
    Math.ceil(data.total / PAGE_SIZE)
  );

  function pageLink(nextPage: number) {
    const nextParams = new URLSearchParams({
      q,
      status,
      sort,
      page: String(nextPage),
    });

    return `/experiments?${nextParams.toString()}`;
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">

      <div className="mx-auto max-w-7xl px-6 py-10">

        <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-blue-400 uppercase">
              Research workspace
            </p>

            <h1 className="text-3xl font-bold">
              My experiments
            </h1>

            <p className="mt-3 text-slate-400">
              Manage and reproduce your numerical
              optimization experiments.
            </p>
          </div>

          <a
            href="#new-experiment"
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
          >
            + New experiment
          </a>

          <Link
            href="/optimization"
            className="rounded-lg border border-blue-500/40 px-5 py-3 text-sm font-semibold text-blue-400 hover:bg-blue-500/10"
          >
            Advanced optimization
          </Link>

          <Link
            href="/compare"
            className="rounded-lg border border-blue-500/40 px-5 py-3 text-sm font-semibold text-blue-400 hover:bg-blue-500/10"
          >
            Compare experiments
          </Link>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        <div className="grid items-start gap-6 xl:grid-cols-[340px_1fr]">

          <section
            id="new-experiment"
            className="scroll-mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <h2 className="text-lg font-semibold">
              New experiment
            </h2>

            <p className="mb-6 mt-2 text-sm text-slate-400">
              Run gradient descent and save the complete
              computation history.
            </p>

            <form
              action={createExperimentAction}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="experiment-name"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Experiment name
                </label>

                <input
                  id="experiment-name"
                  name="name"
                  minLength={2}
                  maxLength={120}
                  placeholder="Gradient descent baseline"
                  required
                  className="field"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  maxLength={2000}
                  placeholder="Research notes..."
                  className="field resize-y"
                />
              </div>

              <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">
                  Algorithm
                </p>

                <p className="mt-1 font-semibold text-blue-300">
                  Gradient Descent
                </p>

                <p className="mt-2 font-mono text-sm">
                  f(x) = x²
                </p>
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
                  name="initial_x"
                  type="number"
                  step="any"
                  min="-10"
                  max="10"
                  defaultValue={
                    single(params.initial_x) || "4"
                  }
                  required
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
                  name="learning_rate"
                  type="number"
                  step="any"
                  min="0.000000000001"
                  max="1.5"
                  defaultValue={
                    single(params.learning_rate) || "0.15"
                  }
                  required
                  className="field"
                />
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
                  name="max_iterations"
                  type="number"
                  min="1"
                  max="1000"
                  step="1"
                  defaultValue={
                    single(params.max_iterations) || "100"
                  }
                  required
                  className="field"
                />
              </div>

              <div>
                <label
                  htmlFor="tolerance"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Gradient tolerance
                </label>

                <input
                  id="tolerance"
                  name="tolerance"
                  type="number"
                  step="any"
                  min="0.000000000001"
                  max="0.01"
                  defaultValue="0.000001"
                  required
                  className="field"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500"
              >
                Run and save experiment
              </button>
            </form>
          </section>

          <section className="min-w-0 space-y-5">

            <form
              action="/experiments"
              method="get"
              className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 md:grid-cols-3"
            >
              <input
                name="q"
                aria-label="Search experiments"
                placeholder="Search experiments..."
                maxLength={120}
                defaultValue={q}
                className="field"
              />

              <select
                name="status"
                aria-label="Filter by status"
                defaultValue={status}
                className="field"
              >
                <option value="">
                  All statuses
                </option>

                <option value="converged">
                  Converged
                </option>

                <option value="diverged">
                  Diverged
                </option>

                <option value="max_iterations">
                  Iteration limit
                </option>

                <option value="stalled">
                  Numerically stalled
                </option>
              </select>

              <select
                name="sort"
                aria-label="Sort experiments"
                defaultValue={sort}
                className="field"
              >
                <option value="newest">
                  Newest first
                </option>

                <option value="oldest">
                  Oldest first
                </option>

                <option value="name">
                  Name A–Z
                </option>

                <option value="loss">
                  Lowest loss
                </option>
              </select>

              <div className="flex items-center gap-3 md:col-span-3">
                <button
                  type="submit"
                  className="rounded-lg bg-slate-700 px-5 py-2 text-sm font-medium hover:bg-slate-600"
                >
                  Apply filters
                </button>

                <Link
                  href="/experiments"
                  className="text-sm text-slate-400 hover:text-white"
                >
                  Reset
                </Link>
              </div>
            </form>

            <p className="text-sm text-slate-400">
              {data.total} matching experiments
            </p>

            {data.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">

                <div className="mb-4 text-4xl text-blue-400">
                  Σ
                </div>

                <h2 className="text-lg font-semibold">
                  No experiments found
                </h2>

                <p className="mt-3 text-sm text-slate-400">
                  Create a new experiment or change
                  your search filters.
                </p>

              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">

                <table className="w-full min-w-[570px] text-left text-sm">

                  <thead className="border-b border-slate-700 text-slate-400">
                    <tr>
                      <th className="p-4">Experiment</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Final loss</th>
                      <th className="p-4">Created</th>
                      <th className="p-4">Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.items.map((experiment) => (
                      <tr
                        key={experiment.id}
                        className="border-b border-slate-800 last:border-0 hover:bg-slate-800/40"
                      >
                        <td className="p-4">
                          <p className="max-w-60 break-words font-medium">
                            {experiment.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {experiment.algorithm.replace(/_/g, " ")}
                            {" · v"}
                            {experiment.algorithm_version}
                          </p>
                        </td>

                        <td
                          className={`p-4 capitalize ${statusClass(experiment.status)}`}
                        >
                          {experiment.status.replace(/_/g, " ")}
                        </td>

                        <td className="p-4 font-mono text-xs">
                          {experiment.final_loss.toExponential(3)}
                        </td>

                        <td className="whitespace-nowrap p-4 text-xs text-slate-400">
                          {formatDate(experiment.created_at)}
                        </td>

                        <td className="p-4">
                          <Link
                            href={`/experiments/${experiment.id}`}
                            className="font-medium text-blue-400 hover:text-blue-300"
                          >
                            Open →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">

              {page > 1 ? (
                <Link
                  href={pageLink(page - 1)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}

              <span className="text-sm text-slate-400">
                Page {page} of {totalPages}
              </span>

              {page < totalPages ? (
                <Link
                  href={pageLink(page + 1)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
                >
                  Next
                </Link>
              ) : (
                <span />
              )}

            </div>

          </section>
        </div>

      </div>
    </main>
  );
}
