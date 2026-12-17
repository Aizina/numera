"use client";

import { useState } from "react";
import Form from "next/form";

import type {
  Data,
  Layout,
} from "plotly.js-dist-min";

import type {
  LandscapeData,
} from "@/lib/visualization";

import PlotlyChart from "@/components/PlotlyChart";


interface Props {
  experimentId: number;
  landscape: LandscapeData;
}


export default function OptimizationLandscape({
  experimentId,
  landscape,
}: Props) {
  const [view, setView] = useState<
    "contour" | "surface"
  >("contour");

  const [logHeight, setLogHeight] =
    useState(false);

  const xLabel = `x${landscape.axis_x + 1}`;
  const yLabel = `x${landscape.axis_y + 1}`;

  const zLabel = logHeight
    ? "log10(1 + f)"
    : "f(x)";

  function transform(value: number) {
    return logHeight
      ? Math.log1p(value) / Math.LN10
      : value;
  }

  function pointLabel(point: LandscapeData["segments"][number][number]) {
    const label = `Iteration ${point.iteration}<br>Slice value: ${point.z.toExponential(5)}`;
    return landscape.dimension > 2 && point.loss != null
      ? `${label}<br>Recorded loss: ${point.loss.toExponential(5)}`
      : label;
  }

  const z = landscape.z.map(
    (row) => row.map(transform)
  );

  const gridTrace: Data =
    view === "surface"
      ? {
          type: "surface",
          name: "Objective surface",

          x: landscape.x,
          y: landscape.y,
          z,

          colorscale: "Viridis",

          opacity: 0.85,

          colorbar: {
            title: { text: zLabel },
          },
        }
      : {
          type: "contour",
          name: "Objective contours",

          x: landscape.x,
          y: landscape.y,
          z,

          colorscale: "Viridis",

          contours: {
            coloring: "heatmap",
          },

          colorbar: {
            title: { text: zLabel },
          },
        };

  const trajectoryTraces: Data[] =
    landscape.segments.map(
      (segment, index) => {
        const x = segment.map(
          (point) => point.x
        );

        const y = segment.map(
          (point) => point.y
        );

        const text = segment.map(pointLabel);

        const common = {
          name: "Optimization trajectory",

          showlegend: index === 0,

          legendgroup: "trajectory",

          x,
          y,
          text,

          hovertemplate:
            "%{text}<extra></extra>",

          line: {
            color: "#fbbf24",
            width: 3,
          },

          marker: {
            color: "#fbbf24",
            size: 4,
          },
        };

        if (view === "surface") {
          return {
            ...common,

            type: "scatter3d",
            mode: "lines+markers",

            z: segment.map(
              (point) => transform(point.z)
            ),
          };
        }

        return {
          ...common,

          type: "scatter",
          mode: "lines+markers",
        };
      }
    );

  const endpoints: Data[] = [];

  const visiblePoints =
    landscape.segments.flat();

  const firstPoint = visiblePoints.find(
    (point) => point.iteration === 0
  );

  const finalPoint = visiblePoints.find(
    (point) =>
      point.iteration === landscape.total_points - 1
  );

  for (const [point, name, color] of [
    [firstPoint, "Initial point", "#fb7185"],
    [finalPoint, "Final point", "#34d399"],
  ] as const) {
    if (!point) {
      continue;
    }

    const common = {
      name,
      x: [point.x],
      y: [point.y],

      marker: {
        color,
        size: 8,
      },

      text: [pointLabel(point)],

      hovertemplate:
        "%{text}<extra>%{fullData.name}</extra>",
    };

    if (view === "surface") {
      endpoints.push({
        ...common,
        type: "scatter3d",
        mode: "markers",
        z: [transform(point.z)],
      });
    } else {
      endpoints.push({
        ...common,
        type: "scatter",
        mode: "markers",
      });
    }
  }

  const data: Data[] = [
    gridTrace,
    ...trajectoryTraces,
    ...endpoints,
  ];

  const layout: Partial<Layout> =
    view === "surface"
      ? {
          scene: {
            xaxis: {
              title: { text: xLabel },
              gridcolor: "#475569",
            },

            yaxis: {
              title: { text: yLabel },
              gridcolor: "#475569",
            },

            zaxis: {
              title: { text: zLabel },
              gridcolor: "#475569",
            },

            bgcolor: "#0f172a",

            camera: {
              eye: {
                x: 1.5,
                y: 1.5,
                z: 1.2,
              },
            },
          },

          margin: {
            l: 0,
            r: 0,
            t: 20,
            b: 60,
          },

          legend: {
            orientation: "h",
          },
        }
      : {
          xaxis: {
            title: { text: xLabel },
            gridcolor: "#334155",
          },

          yaxis: {
            title: { text: yLabel },
            gridcolor: "#334155",
          },

          legend: {
            orientation: "h",
            y: -0.18,
          },

          margin: {
            l: 65,
            r: 60,
            t: 25,
            b: 90,
          },
        };

  const coordinateOptions = Array.from(
    { length: landscape.dimension },
    (_, index) => index
  );

  const fixedCoordinates =
    landscape.anchor
      .map((coordinate, index) => ({
        coordinate,
        index,
      }))
      .filter(
        ({ index }) =>
          index !== landscape.axis_x &&
          index !== landscape.axis_y
      );

  return (
    <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <header className="mb-6">
        <h2 className="text-lg font-semibold">
          Optimization landscape
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Explore the objective function and
          optimization trajectory.
        </p>
      </header>

      <Form
        action={`/experiments/${experimentId}`}
        scroll={false}
        key={`${landscape.axis_x}-${landscape.axis_y}-${landscape.range_mode}`}
        className="mb-5 grid gap-4 sm:grid-cols-2"
      >

        <div>
          <label
            htmlFor="axis-x"
            className="mb-2 block text-sm text-slate-400"
          >
            Horizontal coordinate
          </label>

          <select
            id="axis-x"
            name="axis_x"
            defaultValue={landscape.axis_x}
            className="field"
          >
            {coordinateOptions.map((index) => (
              <option
                key={index}
                value={index}
              >
                x{index + 1}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="axis-y"
            className="mb-2 block text-sm text-slate-400"
          >
            Vertical coordinate
          </label>

          <select
            id="axis-y"
            name="axis_y"
            defaultValue={landscape.axis_y}
            className="field"
          >
            {coordinateOptions.map((index) => (
              <option
                key={index}
                value={index}
              >
                x{index + 1}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="range-mode"
            className="mb-2 block text-sm text-slate-400"
          >
            Visualization range
          </label>

          <select
            id="range-mode"
            name="range_mode"
            defaultValue={landscape.range_mode}
            className="field"
          >
            <option value="focus">
              Focus region
            </option>

            <option value="trajectory">
              Full trajectory
            </option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500"
          >
            Apply coordinates
          </button>
        </div>

      </Form>

      <div className="flex flex-wrap items-center gap-3">

        <button
          type="button"
          aria-pressed={view === "contour"}
          onClick={() => setView("contour")}
          className={`rounded-lg px-4 py-2 text-sm ${
            view === "contour"
              ? "bg-blue-600"
              : "bg-slate-800 hover:bg-slate-700"
          }`}
        >
          Contour plot
        </button>

        <button
          type="button"
          aria-pressed={view === "surface"}
          onClick={() => setView("surface")}
          className={`rounded-lg px-4 py-2 text-sm ${
            view === "surface"
              ? "bg-blue-600"
              : "bg-slate-800 hover:bg-slate-700"
          }`}
        >
          3D surface
        </button>

        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={logHeight}
            onChange={(event) =>
              setLogHeight(event.target.checked)
            }
          />

          Log-transformed values
        </label>

      </div>

      <PlotlyChart
        data={data}
        layout={layout}
        filename={`experiment-${experimentId}-${view}-${xLabel}-${yLabel}-${landscape.range_mode}${logHeight ? "-log" : ""}`}
        height={490}
      />

      <div className="mt-4 space-y-3 text-xs text-slate-400">

        <p>
          Displayed trajectory points:{" "}
          {landscape.visible_points} /{" "}
          {landscape.total_points}.
        </p>

        {landscape.visible_points <
          landscape.total_points && (
          <p>
            Some iterations are outside the focus
            region. Select Full trajectory to
            display the complete path.
          </p>
        )}

        {fixedCoordinates.length > 0 && (
          <div className="rounded-lg border border-slate-700 bg-slate-950 p-4">

            <p className="font-semibold text-slate-300">
              Multidimensional slice
            </p>

            <p className="mt-2">
              Fixed coordinates:{" "}
              {fixedCoordinates
                .map(
                  ({ index, coordinate }) =>
                    `x${index + 1} = ${coordinate}`
                )
                .join(", ")}
            </p>

            <p className="mt-2">
              The displayed trajectory is projected
              onto the selected plane. Surface values
              may differ from actual objective values
              recorded during optimization.
            </p>

          </div>
        )}

        {logHeight && (
          <p>
            Displayed height and colors use
            log10(1 + f). Saved mathematical
            results remain unchanged.
          </p>
        )}

      </div>

    </section>
  );
}
