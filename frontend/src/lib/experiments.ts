
import "server-only";

import { redirect } from "next/navigation";

import { getSessionToken } from "@/lib/auth";

import type {
  GradientDescentParams,
  OptimizationResult,
} from "@/services/optimization";


const API_URL = (
  process.env.API_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");


export interface ExperimentParameters
  extends GradientDescentParams {
  tolerance: number;
}

export type Algorithm =
  | "gradient_descent"
  | "momentum"
  | "newton"
  | "bfgs"
  | "conjugate_gradient";

export type Objective =
  | "sphere"
  | "rosenbrock"
  | "ill_conditioned";

export type ExperimentStatus =
  | OptimizationResult["status"]
  | "stalled";

export interface AdvancedParameters {
  algorithm: Algorithm;
  function: Objective;
  initial_x: number[];
  learning_rate: number | null;
  momentum: number | null;
  max_iterations: number;
  tolerance: number;
}

export interface AdvancedIteration {
  iteration: number;
  x: number[];
  loss: number;
  gradient: number[];
  gradient_norm: number;
}

export interface AdvancedResult {
  algorithm: Algorithm;
  function: Objective;
  initial_x: number[];
  learning_rate: number | null;
  final_x: number[];
  final_loss: number;
  iterations: number;
  status: ExperimentStatus;
  stop_reason: string;
  history: AdvancedIteration[];
}

export interface ExperimentSummary {
  id: number;
  name: string;
  description: string;
  algorithm: string;
  algorithm_version: string;
  status: ExperimentStatus;
  final_loss: number;
  created_at: string;
  updated_at: string;
}


export interface Experiment extends ExperimentSummary {
  parameters: ExperimentParameters | AdvancedParameters;
  result: OptimizationResult | AdvancedResult;
}


export interface ExperimentList {
  items: ExperimentSummary[];
  total: number;
  limit: number;
  offset: number;
}


export function parseExperimentId(
  value: string
): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);

  if (
    !Number.isSafeInteger(id) ||
    id > 2147483647
  ) {
    return null;
  }

  return id;
}


export async function experimentFetch(
  path = "",
  options: RequestInit = {}
): Promise<Response> {
  const token = await getSessionToken();

  if (!token) {
    return new Response(null, {
      status: 401,
    });
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Authorization",
    `Bearer ${token}`
  );

  if (options.body) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  return fetch(
    `${API_URL}/api/experiments${path}`,
    {
      ...options,
      headers,
      cache: "no-store",
    }
  );
}


export async function getExperiments(
  query: URLSearchParams
): Promise<ExperimentList> {
  const response = await experimentFetch(
    `?${query.toString()}`
  );

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    throw new Error("Unable to load experiments.");
  }

  return response.json();
}


export async function getExperiment(
  id: number
): Promise<Experiment | null> {
  const response = await experimentFetch(`/${id}`);

  if (response.status === 401) {
    redirect("/login");
  }

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to load experiment.");
  }

  return response.json();
}
