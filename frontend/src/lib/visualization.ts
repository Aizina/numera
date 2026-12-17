import "server-only";

import { redirect } from "next/navigation";

import {
  experimentFetch,
  type Experiment,
} from "@/lib/experiments";


export type RangeMode =
  | "focus"
  | "trajectory";


export interface LandscapePoint {
  iteration: number;
  x: number;
  y: number;
  z: number;
  loss: number | null;
}


export interface LandscapeData {
  function: string;
  dimension: number;
  axis_x: number;
  axis_y: number;
  anchor: number[];
  range_mode: RangeMode;

  x: number[];
  y: number[];
  z: number[][];

  segments: LandscapePoint[][];

  visible_points: number;
  total_points: number;
}


export interface ConvergenceSeries {
  id: number;
  name: string;

  history: {
    iteration: number;
    loss: number;
    gradient_norm: number;
  }[];
}


export function makeConvergenceSeries(
  experiment: Experiment
): ConvergenceSeries {
  return {
    id: experiment.id,

    name:
      `${experiment.name} (#${experiment.id})`,

    history: experiment.result.history.map(
      (point) => ({
        iteration: point.iteration,
        loss: point.loss,

        gradient_norm: "gradient_norm" in point
          ? point.gradient_norm
          : Math.abs(point.gradient),
      })
    ),
  };
}


export async function getLandscape(
  id: number,
  axisX: number,
  axisY: number,
  rangeMode: RangeMode
): Promise<LandscapeData> {
  const query = new URLSearchParams({
    axis_x: String(axisX),
    axis_y: String(axisY),
    range_mode: rangeMode,
  });

  const response = await experimentFetch(
    `/${id}/landscape?${query.toString()}`
  );

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    throw new Error(
      "Unable to load optimization landscape."
    );
  }

  return response.json();
}
