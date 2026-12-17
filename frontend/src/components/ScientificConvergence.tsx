"use client";

import { useState } from "react";

import type { Data, Layout } from "plotly.js-dist-min";

import type {
  ConvergenceSeries,
} from "@/lib/visualization";

import PlotlyChart from "@/components/PlotlyChart";


interface Props {
  series: ConvergenceSeries[];
}


const COLORS = [
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#c084fc",
  "#fb7185",
];

const LOG_FLOOR = 1e-30;


export default function ScientificConvergence({
  series,
}: Props) {
  const [metric, setMetric] = useState<
    "loss" | "gradient_norm"
  >("loss");

  const [scale, setScale] = useState<
    "linear" | "log"
  >("log");

  const metricLabel =
    metric === "loss"
      ? "Objective function value"
      : "Gradient norm";

  const data: Data[] = series.map(
    (experiment, index) => {
      const values = experiment.history.map(
        (point) => point[metric]
      );

      return {
        type: "scatter",

        mode: values.length > 200 ? "lines" : "lines+markers",

        name: experiment.name,

        x: experiment.history.map(
          (point) => point.iteration
        ),

        y: values.map(
          (value) =>
            scale === "log"
              ? Math.max(value, LOG_FLOOR)
              : value
        ),

        text: values.map(
          (value) => value.toExponential(8)
        ),

        hovertemplate:
          "Iteration: %{x}" +
          "<br>Original value: %{text}" +
          "<extra>%{fullData.name}</extra>",

        line: {
          color: COLORS[index % COLORS.length],
          width: 2,
        },

        marker: {
          size: 4,
        },
      };
    }
  );

  const layout: Partial<Layout> = {
    xaxis: {
      title: { text: "Iteration" },
      gridcolor: "#334155",
      zerolinecolor: "#475569",
    },

    yaxis: {
      title: { text: metricLabel },
      type: scale,
      gridcolor: "#334155",
      zerolinecolor: "#475569",
      exponentformat: "e",
    },

    legend: {
      orientation: "h",
      y: -0.22,
    },

    margin: {
      l: 80,
      r: 25,
      t: 35,
      b: 100,
    },

    hovermode: "closest",
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <header className="mb-5">
        <h2 className="text-lg font-semibold">
          Scientific convergence analysis
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Analyze the numerical behavior of optimization
          algorithms across iterations.
        </p>
      </header>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">

        <div>
          <label
            htmlFor="convergence-metric"
            className="mb-2 block text-sm text-slate-400"
          >
            Metric
          </label>

          <select
            id="convergence-metric"
            value={metric}
            onChange={(event) =>
              setMetric(
                event.target.value as
                  "loss" | "gradient_norm"
              )
            }
            className="field"
          >
            <option value="loss">
              Objective function value
            </option>

            <option value="gradient_norm">
              Gradient norm
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="convergence-scale"
            className="mb-2 block text-sm text-slate-400"
          >
            Y-axis scale
          </label>

          <select
            id="convergence-scale"
            value={scale}
            onChange={(event) =>
              setScale(
                event.target.value as "linear" | "log"
              )
            }
            className="field"
          >
            <option value="linear">
              Linear
            </option>

            <option value="log">
              Logarithmic
            </option>
          </select>
        </div>

      </div>

      <PlotlyChart
        data={data}
        layout={layout}
        filename={`numera-${metric}-${scale}`}
        height={440}
      />

      {scale === "log" && (
        <p className="mt-3 text-xs text-slate-400">
          Values below 1e-30 are displayed at 1e-30
          for logarithmic visualization. Original
          values are preserved in hover labels.
        </p>
      )}

      <p className="mt-2 text-xs text-slate-400">
        Use the camera icon in the chart toolbar
        to export the graph as a PNG image.
      </p>

    </section>
  );
}
