
"use client";

import { useActionState, useState } from "react";

import {
  createAdvancedExperimentAction,
} from "@/app/optimization/actions";


type Algorithm =
  | "gradient_descent"
  | "momentum"
  | "newton"
  | "bfgs"
  | "conjugate_gradient";

type Objective =
  | "sphere"
  | "rosenbrock"
  | "ill_conditioned";


const objectives = {
  sphere: {
    formula: "f(x) = Σ xᵢ²",
    description:
      "A convex quadratic function with a global minimum at the origin.",
  },

  rosenbrock: {
    formula:
      "f(x) = Σ [100(xᵢ₊₁ − xᵢ²)² + (1 − xᵢ)²]",
    description:
      "A non-convex benchmark with a narrow curved valley.",
  },

  ill_conditioned: {
    formula: "f(x) = ½ xᵀAx",
    description:
      "A positive definite quadratic with condition number 100.",
  },
};


const algorithmDescriptions = {
  gradient_descent:
    "First-order optimization using a fixed learning rate.",

  momentum:
    "Gradient descent with accumulated velocity.",

  newton:
    "Hessian-based optimization with backtracking line search.",

  bfgs:
    "Quasi-Newton optimization using an inverse Hessian approximation.",

  conjugate_gradient:
    "Linear conjugate gradient for positive definite quadratic functions.",
};


export default function OptimizationForm() {
  const [algorithm, setAlgorithm] =
    useState<Algorithm>("newton");

  const [objective, setObjective] =
    useState<Objective>("rosenbrock");

  const [state, formAction, pending] =
    useActionState(
      createAdvancedExperimentAction,
      { error: "" }
    );

  const usesLearningRate =
    algorithm === "gradient_descent" ||
    algorithm === "momentum";

  function changeAlgorithm(value: Algorithm) {
    setAlgorithm(value);

    if (
      value === "conjugate_gradient" &&
      objective === "rosenbrock"
    ) {
      setObjective("sphere");
    }
  }

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"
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
          defaultValue="Optimization experiment"
          required
          className="field"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm text-slate-300"
        >
          Research notes
        </label>

        <textarea
          id="description"
          name="description"
          maxLength={2000}
          rows={3}
          placeholder="Describe the purpose of this experiment..."
          className="field resize-y"
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">

        <div>
          <label
            htmlFor="algorithm"
            className="mb-2 block text-sm text-slate-300"
          >
            Optimization algorithm
          </label>

          <select
            id="algorithm"
            name="algorithm"
            value={algorithm}
            onChange={(event) =>
              changeAlgorithm(
                event.target.value as Algorithm
              )
            }
            className="field"
          >
            <option value="gradient_descent">
              Gradient Descent
            </option>

            <option value="momentum">
              Momentum
            </option>

            <option value="newton">
              Newton&apos;s Method
            </option>

            <option value="bfgs">
              BFGS
            </option>

            <option value="conjugate_gradient">
              Conjugate Gradient
            </option>
          </select>

          <p className="mt-2 text-xs text-slate-400">
            {algorithmDescriptions[algorithm]}
          </p>
        </div>

        <div>
          <label
            htmlFor="function"
            className="mb-2 block text-sm text-slate-300"
          >
            Objective function
          </label>

          <select
            id="function"
            name="function"
            value={objective}
            onChange={(event) =>
              setObjective(
                event.target.value as Objective
              )
            }
            className="field"
          >
            <option value="sphere">
              Sphere
            </option>

            <option
              value="rosenbrock"
              disabled={algorithm === "conjugate_gradient"}
            >
              Rosenbrock
            </option>

            <option value="ill_conditioned">
              Ill-conditioned quadratic
            </option>
          </select>
        </div>

      </div>

      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">

        <p className="break-words font-mono text-lg text-blue-300">
          {objectives[objective].formula}
        </p>

        <p className="mt-2 text-sm text-slate-400">
          {objectives[objective].description}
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
          defaultValue="-1.2, 1"
          maxLength={300}
          required
          className="field font-mono"
        />

        <p className="mt-2 text-xs text-slate-400">
          Enter 2–10 comma-separated coordinates.
          For example: -1.2, 1, 0.5
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">

        {usesLearningRate && (
          <div>
            <label
              htmlFor="learning-rate"
              className="mb-2 block text-sm text-slate-300"
            >
              Learning rate
            </label>

            <input
              id="learning-rate"
              name="learning_rate"
              type="number"
              min="0.000000000001"
              max="1.5"
              step="any"
              defaultValue="0.001"
              required
              className="field"
            />
          </div>
        )}

        {algorithm === "momentum" && (
          <div>
            <label
              htmlFor="momentum"
              className="mb-2 block text-sm text-slate-300"
            >
              Momentum coefficient (β)
            </label>

            <input
              id="momentum"
              name="momentum"
              type="number"
              min="0"
              max="0.999999"
              step="any"
              defaultValue="0.9"
              required
              className="field"
            />
          </div>
        )}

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
            max="5000"
            step="1"
            defaultValue="1000"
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

      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending
          ? "Computing..."
          : "Run and save experiment"}
      </button>

    </form>
  );
}
