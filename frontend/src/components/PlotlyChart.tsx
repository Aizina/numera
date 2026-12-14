"use client";

import { useEffect, useRef, useState } from "react";

import type {
  Data,
  Layout,
} from "plotly.js-dist-min";


interface Props {
  data: Data[];
  layout: Partial<Layout>;
  filename?: string;
  height?: number;
}


export default function PlotlyChart({
  data,
  layout,
  filename = "numera-chart",
  height = 420,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const graph = document.createElement("div");

    graph.style.width = "100%";
    graph.style.height = `${height}px`;

    container.appendChild(graph);

    let disposed = false;

    let purge: (() => void) | undefined;

    async function renderChart() {
      try {
        const { default: Plotly } = await import(
          "plotly.js-dist-min"
        );

        if (disposed) {
          return;
        }

        setError("");

        await Plotly.newPlot(
          graph,
          data,
          {
            autosize: true,
            height,

            paper_bgcolor: "#0f172a",
            plot_bgcolor: "#0f172a",

            font: {
              color: "#cbd5e1",
              family: "Arial, sans-serif",
            },

            margin: {
              l: 70,
              r: 30,
              t: 35,
              b: 65,
            },

            ...layout,
          },
          {
            responsive: true,
            displaylogo: false,
            scrollZoom: false,

            toImageButtonOptions: {
              format: "png",
              filename,
              scale: 2,
            },
          }
        );

        purge = () => Plotly.purge(graph);

        if (disposed) {
          purge();
        }

      } catch {
        if (!disposed) {
          setError("Unable to render the chart.");
        }
      }
    }

    void renderChart();

    return () => {
      disposed = true;

      purge?.();

      graph.remove();
    };
  }, [data, layout, filename, height]);

  return (
    <div className="min-w-0 w-full">
      {error && (
        <p
          role="alert"
          className="mb-3 text-sm text-red-400"
        >
          {error}
        </p>
      )}

      <div
        ref={containerRef}
        className="w-full"
        style={{ minHeight: height }}
      />
    </div>
  );
}