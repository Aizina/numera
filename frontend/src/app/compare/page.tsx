import type { Metadata } from "next";

import Link from "next/link";

import {
  getExperiments,
  getExperiment,
  parseExperimentId,
  type Experiment,
} from "@/lib/experiments";

import {
  makeConvergenceSeries,
} from "@/lib/visualization";

import ScientificConvergence from "@/components/ScientificConvergence";


export const metadata: Metadata = {
  title: "Compare experiments | Numera",
};


interface Props {
  searchParams: Promise<{
    id?: string | string[];
    extra?: string;
    run?: string;
  }>;
}


const MAX_EXPERIMENTS = 5;


function setupSignature(
  experiment: Experiment
): string {
  return JSON.stringify([
    experiment.result.function,
    experiment.parameters.initial_x,
    experiment.parameters.tolerance,
    experiment.parameters.max_iterations,
    experiment.algorithm_version,
  ]);
}


export default async function ComparePage({
  searchParams,
}: Props) {
  const query = await searchParams;

  const available = await getExperiments(
    new URLSearchParams({
      limit: "100",
      sort: "newest",
    })
  );

  const checkboxIds =
    Array.isArray(query.id)
      ? query.id
      : query.id
        ? [query.id]
        : [];

  const extra =
    typeof query.extra === "string"
      ? query.extra
      : "";

  const extraIds = extra
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const parsedIds = [
    ...checkboxIds,
    ...extraIds,
  ].map(parseExperimentId);

  const selectedIds = Array.from(
    new Set(
      parsedIds.filter(
        (id): id is number => id !== null
      )
    )
  );

  const submitted = query.run === "1";

  let error = "";

  let experiments: Experiment[] = [];

  if (submitted) {
    if (parsedIds.some((id) => id === null)) {
      error = "One or more experiment IDs are invalid.";

    } else if (
      selectedIds.length < 2 ||
      selectedIds.length > MAX_EXPERIMENTS
    ) {
      error = "Please select between 2 and 5 experiments.";

    } else {
      const results = await Promise.all(
        selectedIds.map(
          (id) => getExperiment(id)
        )
      );

      if (results.some((item) => item === null)) {
        error =
          "One or more selected experiments are unavailable.";

      } else {
        experiments = results.filter(
          (item): item is Experiment => item !== null
        );
      }
    }
  }

  const comparable =
    experiments.length > 0 &&
    experiments.every(
      (experiment) =>
        setupSignature(experiment) ===
        setupSignature(experiments[0])
    );

  const series = experiments.map(
    makeConvergenceSeries
  );

  const availableIds = new Set(
    available.items.map(
      (item) => item.id
    )
  );

  const manualSelection = selectedIds
    .filter(
      (id) => !availableIds.has(id)
    )
    .join(", ");

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">

      <div className="mx-auto max-w-7xl px-6 py-10">

        <header className="mb-8">

          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-400 uppercase">
            Research and analysis
          </p>

          <h1 className="text-3xl font-bold">
            Compare experiments
          </h1>

          <p className="mt-3 text-slate-400">
            Compare numerical accuracy, convergence
            behavior and gradient norms.
          </p>

          <Link
            href="/experiments"
            className="mt-4 inline-block text-sm text-blue-400 hover:text-blue-300"
          >
            ← Back to experiments
          </Link>

        </header>

        <section className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-lg font-semibold">
            Select experiments
          </h2>

          <p className="mb-5 mt-2 text-sm text-slate-400">
            Choose between 2 and 5 saved experiments.
          </p>

          <form
            action="/compare"
            method="get"
            key={selectedIds.join(",")}
          >
            <input
              type="hidden"
              name="run"
              value="1"
            />

            {available.items.length === 0 ? (
              <p className="py-5 text-slate-400">
                No experiments are available.
                Create experiments in the optimization
                laboratory first.
              </p>
            ) : (
              <div className="grid max-h-96 gap-3 overflow-y-auto md:grid-cols-2 lg:grid-cols-3">

                {available.items.map(
                  (experiment) => (
                    <label
                      key={experiment.id}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 p-4 hover:bg-slate-800"
                    >

                      <input
                        type="checkbox"
                        name="id"
                        value={experiment.id}
                        defaultChecked={
                          selectedIds.includes(
                            experiment.id
                          )
                        }
                        className="mt-1 h-4 w-4 accent-blue-500"
                      />

                      <div className="min-w-0">

                        <p className="break-words font-medium">
                          {experiment.name}
                        </p>

                        <p className="mt-1 text-xs capitalize text-slate-400">
                          #{experiment.id}
                          {" · "}
                          {experiment.algorithm.replace(
                            /_/g,
                            " "
                          )}
                        </p>

                        <p className="mt-2 font-mono text-xs text-blue-300">
                          Loss:{" "}
                          {experiment.final_loss.toExponential(3)}
                        </p>

                        <p className="mt-1 text-xs capitalize text-slate-400">
                          {experiment.status.replace(
                            /_/g,
                            " "
                          )}
                        </p>

                      </div>
                    </label>
                  )
                )}

              </div>
            )}

            <div className="mt-5">
              <label
                htmlFor="extra-experiments"
                className="mb-2 block text-sm text-slate-300"
              >
                Additional experiment IDs (optional)
              </label>

              <input
                id="extra-experiments"
                name="extra"
                defaultValue={manualSelection}
                placeholder="For example: 12, 15"
                maxLength={100}
                className="field"
              />

              <p className="mt-2 text-xs text-slate-500">
                The selector shows your 100 most recent
                experiments. Enter IDs to include older
                experiments.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                Compare selected experiments
              </button>

              <Link
                href="/compare"
                className="rounded-lg border border-slate-700 px-5 py-3 text-sm hover:bg-slate-800"
              >
                Reset selection
              </Link>

            </div>

          </form>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
            >
              {error}
            </p>
          )}

        </section>

        {experiments.length >= 2 && (
          <div className="space-y-6">

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm">

              <p className="font-semibold text-slate-200">
                {comparable
                  ? "Matching experimental setup"
                  : "Different experimental conditions"}
              </p>

              <p className="mt-2 text-slate-400">
                {comparable
                  ? "Objective, initial point, tolerance, iteration limit and engine version match. Algorithm-specific parameters may differ."
                  : "The selected experiments differ in objective, initial point, tolerance, iteration limit or engine version. Interpret the comparison with caution."}
              </p>

            </div>

            <ScientificConvergence series={series} />

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-5 text-lg font-semibold">
                Numerical results
              </h2>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[980px] text-left text-sm">

                  <thead className="border-b border-slate-700 text-slate-400">

                    <tr>
                      <th className="p-3">Experiment</th>
                      <th className="p-3">Algorithm</th>
                      <th className="p-3">Function</th>
                      <th className="p-3">Dimension</th>
                      <th className="p-3">Iterations</th>
                      <th className="p-3">Final loss</th>
                      <th className="p-3">Gradient norm</th>
                      <th className="p-3">Status</th>
                    </tr>

                  </thead>

                  <tbody>
                    {experiments.map(
                      (experiment, index) => {
                        const history =
                          series[index].history;

                        const lastPoint =
                          history[history.length - 1];

                        const dimension =
                          Array.isArray(
                            experiment.parameters.initial_x
                          )
                            ? experiment.parameters.initial_x.length
                            : 1;

                        return (
                          <tr
                            key={experiment.id}
                            className="border-b border-slate-800 last:border-0"
                          >

                            <td className="p-3">
                              <Link
                                href={`/experiments/${experiment.id}`}
                                className="font-medium text-blue-400 hover:text-blue-300"
                              >
                                {experiment.name}
                              </Link>
                            </td>

                            <td className="p-3 capitalize">
                              {experiment.algorithm.replace(
                                /_/g,
                                " "
                              )}
                            </td>

                            <td className="p-3 capitalize">
                              {experiment.result.function.replace(
                                /_/g,
                                " "
                              )}
                            </td>

                            <td className="p-3">
                              {dimension}
                            </td>

                            <td className="p-3 font-mono">
                              {experiment.result.iterations}
                            </td>

                            <td className="p-3 font-mono">
                              {experiment.final_loss.toExponential(4)}
                            </td>

                            <td className="p-3 font-mono">
                              {lastPoint.gradient_norm.toExponential(4)}
                            </td>

                            <td className="p-3 capitalize">
                              {experiment.status.replace(
                                /_/g,
                                " "
                              )}
                            </td>

                          </tr>
                        );
                      }
                    )}
                  </tbody>

                </table>

              </div>

              <p className="mt-5 text-xs text-slate-400">
                Iteration counts do not directly measure
                execution time. Different algorithms have
                different computational costs per iteration.
              </p>

            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-5 text-lg font-semibold">
                Experimental parameters
              </h2>

              <div className="grid gap-4 lg:grid-cols-2">

                {experiments.map((experiment) => (
                  <article
                    key={experiment.id}
                    className="rounded-xl border border-slate-700 bg-slate-950 p-4"
                  >
                    <h3 className="mb-3 font-semibold">
                      {experiment.name}
                    </h3>

                    <pre className="overflow-x-auto text-xs leading-relaxed text-blue-300">
                      {JSON.stringify(
                        experiment.parameters,
                        null,
                        2
                      )}
                    </pre>

                  </article>
                ))}

              </div>

            </section>

          </div>
        )}

      </div>
    </main>
  );
}
