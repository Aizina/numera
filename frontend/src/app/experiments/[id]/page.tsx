import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getExperiment,
  parseExperimentId,
} from "@/lib/experiments";

import {
  updateExperimentAction,
  deleteExperimentAction,
  rerunExperimentAction,
} from "@/app/experiments/actions";

import ScientificConvergence from "@/components/ScientificConvergence";

import OptimizationLandscape from "@/components/OptimizationLandscape";

import {
  getLandscape,
  makeConvergenceSeries,
} from "@/lib/visualization";


export const metadata: Metadata = {
  title: "Experiment details | Numera",
};


interface Props {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
    updated?: string;
    axis_x?: string;
    axis_y?: string;
    range_mode?: string;
  }>;
}


function formatNumeric(
  value: number | number[],
  precision = 4
): string {
  if (Array.isArray(value)) {
    return `[${value
      .map((item) => item.toExponential(precision))
      .join(", ")}]`;
  }

  return value.toExponential(precision);
}

function readAxis(
  value: string | undefined,
  dimension: number,
  fallback: number
): number {
  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    return fallback;
  }

  const axis = Number(value);

  return Number.isInteger(axis) &&
    axis >= 0 &&
    axis < dimension
    ? axis
    : fallback;
}

export default async function ExperimentDetailsPage({
  params,
  searchParams,
}: Props) {
  const routeParams = await params;
  const query = await searchParams;

  const id = parseExperimentId(routeParams.id);

  if (id === null) {
    notFound();
  }

  const experiment = await getExperiment(id);

  if (!experiment) {
    notFound();
  }

  const result = experiment.result;
  const parameters = experiment.parameters;

  const dimension = Array.isArray(
    parameters.initial_x
  )
    ? parameters.initial_x.length
    : 1;

  const axisX = readAxis(
    query.axis_x,
    dimension,
    0
  );

  const defaultAxisY = axisX === 0 ? 1 : 0;

  const requestedAxisY = readAxis(
    query.axis_y,
    dimension,
    defaultAxisY
  );

  const sameAxis =
    dimension > 1 &&
    axisX === requestedAxisY;

  const axisY = sameAxis
    ? defaultAxisY
    : requestedAxisY;

  const rangeMode =
    query.range_mode === "trajectory"
      ? "trajectory"
      : "focus";

  const landscape =
    dimension > 1
      ? await getLandscape(
          id,
          axisX,
          axisY,
          rangeMode
        )
      : null;

  const convergenceSeries = [
    makeConvergenceSeries(experiment),
  ];

  const updateAction =
    updateExperimentAction.bind(null, id);

  const deleteAction =
    deleteExperimentAction.bind(null, id);

  const rerunAction =
    rerunExperimentAction.bind(null, id);

  const statusLabels = {
    converged: "Converged",
    diverged: "Diverged",
    max_iterations: "Iteration limit reached",
    stalled: "Numerically stalled",
  };

  const statusColor =
    result.status === "converged"
      ? "text-emerald-400"
      : result.status === "diverged"
        ? "text-red-400"
        : "text-amber-400";

  const parameterRows = [
    {
      name: "Objective function",
      value: result.function.replace(/_/g, " "),
    },
    {
      name: "Initial point",
      value: Array.isArray(parameters.initial_x)
        ? `[${parameters.initial_x.join(", ")}]`
        : String(parameters.initial_x),
    },
    {
      name: "Dimension",
      value: Array.isArray(parameters.initial_x)
        ? parameters.initial_x.length
        : 1,
    },
    {
      name: "Learning rate",
      value: parameters.learning_rate ?? "Not applicable",
    },

    ...(
      "momentum" in parameters &&
      parameters.momentum !== null
        ? [
            {
              name: "Momentum",
              value: parameters.momentum,
            },
          ]
        : []
    ),

    {
      name: "Maximum iterations",
      value: parameters.max_iterations,
    },
    {
      name: "Tolerance",
      value: parameters.tolerance.toExponential(),
    },
    {
      name: "Algorithm version",
      value: experiment.algorithm_version,
    },
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">

      <div className="mx-auto max-w-7xl px-6 py-10">

        <Link
          href="/experiments"
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          ← Back to experiments
        </Link>

        <header className="my-7 flex flex-wrap items-start justify-between gap-5">

          <div className="min-w-0">
            <h1 className="break-words text-3xl font-bold">
              {experiment.name}
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Experiment #{experiment.id}
              {" · "}
              {experiment.algorithm.replace(/_/g, " ")}
              {" · v"}
              {experiment.algorithm_version}
            </p>

            <p className="mt-3 max-w-2xl whitespace-pre-wrap break-words text-sm text-slate-400">
              {experiment.description || "No description"}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <a
              href={`/api/experiments/${id}/export`}
              className="rounded-lg border border-slate-700 px-4 py-3 text-sm font-medium hover:bg-slate-800"
            >
              Export CSV
            </a>

            <form action={rerunAction}>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                Rerun experiment
              </button>
            </form>

          </div>
        </header>

        {query.error && (
          <p
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
          >
            {query.error}
          </p>
        )}

        {query.updated === "1" && (
          <p
            role="status"
            className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400"
          >
            Experiment updated successfully.
          </p>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {[
            {
              label: "Final x",
              value: formatNumeric(result.final_x),
            },
            {
              label: "Final loss",
              value: formatNumeric(result.final_loss),
            },
            {
              label: "Iterations",
              value: result.iterations,
            },
            {
              label: "Status",
              value: statusLabels[result.status],
              color: statusColor,
            },
          ].map((item) => (
            <section
              key={item.label}
              className="rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <p className="text-sm text-slate-400">
                {item.label}
              </p>

              <p className={`mt-3 break-words text-xl font-bold ${item.color ?? ""}`}>
                {item.value}
              </p>
            </section>
          ))}

        </div>

        <div className="mb-6 space-y-6">

          <ScientificConvergence
            series={convergenceSeries}
          />

          {sameAxis && (
            <p
              role="status"
              className="text-sm text-amber-400"
            >
              Select two different coordinates.
              The vertical coordinate has been adjusted.
            </p>
          )}

          {landscape && (
            <OptimizationLandscape
              experimentId={id}
              landscape={landscape}
            />
          )}

        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">

          <div className="min-w-0 space-y-6">

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="font-semibold">
                Convergence history
              </h2>

              <p className="mb-5 mt-2 text-sm text-slate-400">
                Objective function value per iteration
              </p>

              {"stop_reason" in result && (
                <div className="mb-5 rounded-lg border border-slate-700 bg-slate-950 p-4">
                  <p className="text-xs text-slate-400">
                    Stopping criterion
                  </p>

                  <p className="mt-2 text-sm text-slate-200">
                    {result.stop_reason}
                  </p>
                </div>
              )}

            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-5 font-semibold">
                Iteration history
              </h2>

              <div className="max-h-96 overflow-auto">
                <table className="w-full min-w-[420px] text-left text-sm">

                  <thead className="sticky top-0 bg-slate-900 text-slate-400">
                    <tr className="border-b border-slate-700">
                      <th className="p-3">Iteration</th>
                      <th className="p-3">x</th>
                      <th className="p-3">Loss</th>
                      <th className="p-3">Gradient</th>
                    </tr>
                  </thead>

                  <tbody className="font-mono text-xs">
                    {result.history.map((point) => (
                      <tr
                        key={point.iteration}
                        className="border-b border-slate-800"
                      >
                        <td className="p-3">
                          {point.iteration}
                        </td>

                        <td className="p-3">
                          {formatNumeric(point.x, 5)}
                        </td>

                        <td className="p-3">
                          {point.loss.toExponential(5)}
                        </td>

                        <td className="p-3">
                          {formatNumeric(point.gradient, 5)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

            </section>
          </div>

          <aside className="space-y-6">

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-4 font-semibold">
                Experiment parameters
              </h2>

              <dl className="text-sm">

                {parameterRows.map((item) => (
                  <div
                    key={item.name}
                    className="flex justify-between gap-3 border-b border-slate-800 py-3 last:border-0"
                  >
                    <dt className="text-slate-400">
                      {item.name}
                    </dt>

                    <dd className="break-all text-right font-mono">
                      {item.value}
                    </dd>
                  </div>
                ))}

              </dl>

            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h2 className="mb-5 font-semibold">
                Edit experiment
              </h2>

              <form
                action={updateAction}
                className="space-y-4"
              >

                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm text-slate-300"
                  >
                    Name
                  </label>

                  <input
                    id="name"
                    name="name"
                    defaultValue={experiment.name}
                    minLength={2}
                    maxLength={120}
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
                    defaultValue={experiment.description}
                    rows={4}
                    maxLength={2000}
                    className="field resize-y"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
                >
                  Save changes
                </button>

              </form>

            </section>

            <section className="rounded-2xl border border-red-500/20 bg-slate-900 p-6">

              <h2 className="font-semibold text-red-400">
                Danger zone
              </h2>

              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-red-400">
                  Delete experiment
                </summary>

                <p className="my-4 text-xs text-slate-400">
                  This action permanently removes the
                  experiment and all saved results.
                </p>

                <form action={deleteAction}>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold hover:bg-red-500"
                  >
                    Confirm deletion
                  </button>
                </form>

              </details>

            </section>

          </aside>
        </div>

      </div>
    </main>
  );
}
