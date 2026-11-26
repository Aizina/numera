
const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export interface GradientDescentParams {
  initial_x: number;
  learning_rate: number;
  max_iterations: number;
}

export interface Iteration {
  iteration: number;
  x: number;
  loss: number;
  gradient: number;
}

export interface OptimizationResult {
  algorithm: string;
  function: string;
  initial_x: number;
  learning_rate: number;
  final_x: number;
  final_loss: number;
  iterations: number;
  status: "converged" | "diverged" | "max_iterations";
  history: Iteration[];
}

export async function runGradientDescent(
  params: GradientDescentParams
): Promise<OptimizationResult> {
  const response = await fetch(
    `${API_URL}/api/optimization/gradient-descent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Experiment failed. HTTP status: ${response.status}`
    );
  }

  return response.json();
}
