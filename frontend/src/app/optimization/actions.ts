"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  experimentFetch,
  type Experiment,
} from "@/lib/experiments";


interface ActionState {
  error: string;
}


export async function createAdvancedExperimentAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = String(
    formData.get("name") ?? ""
  ).trim();

  const description = String(
    formData.get("description") ?? ""
  ).trim();

  const algorithm = String(
    formData.get("algorithm") ?? ""
  );

  const objective = String(
    formData.get("function") ?? ""
  );

  const rawPoint = String(
    formData.get("initial_x") ?? ""
  );

  if (name.length < 2 || name.length > 120) {
    return {
      error: "Experiment name must contain 2–120 characters.",
    };
  }

  if (rawPoint.length > 300) {
    return {
      error: "Initial point is too long.",
    };
  }

  const coordinates = rawPoint
    .split(",")
    .map((item) => item.trim());

  const initialX = coordinates.map(Number);

  if (
    initialX.length < 2 ||
    initialX.length > 10 ||
    coordinates.some((item) => item === "") ||
    initialX.some(
      (number) =>
        !Number.isFinite(number) ||
        Math.abs(number) > 10
    )
  ) {
    return {
      error:
        "Enter 2–10 comma-separated coordinates between -10 and 10.",
    };
  }

  function readNumber(key: string) {
    const raw = String(
      formData.get(key) ?? ""
    ).trim();

    return raw === ""
      ? Number.NaN
      : Number(raw);
  }

  const maxIterations = readNumber(
    "max_iterations"
  );

  const tolerance = readNumber("tolerance");

  if (
    !Number.isInteger(maxIterations) ||
    maxIterations < 1 ||
    maxIterations > 5000 ||
    !Number.isFinite(tolerance) ||
    tolerance < 1e-12 ||
    tolerance > 1e-2
  ) {
    return {
      error: "Invalid iteration limit or tolerance.",
    };
  }

  const parameters = {
    algorithm,
    function: objective,
    initial_x: initialX,
    max_iterations: maxIterations,
    tolerance,

    ...(
      algorithm === "gradient_descent" ||
      algorithm === "momentum"
        ? {
            learning_rate:
              readNumber("learning_rate"),
          }
        : {}
    ),

    ...(
      algorithm === "momentum"
        ? {
            momentum: readNumber("momentum"),
          }
        : {}
    ),
  };

  if (
    "learning_rate" in parameters &&
    (
      !Number.isFinite(parameters.learning_rate) ||
      parameters.learning_rate! <= 0 ||
      parameters.learning_rate! > 1.5
    )
  ) {
    return {
      error: "Learning rate must be greater than 0 and at most 1.5.",
    };
  }

  if (
    "momentum" in parameters &&
    (
      !Number.isFinite(parameters.momentum) ||
      parameters.momentum! < 0 ||
      parameters.momentum! >= 1
    )
  ) {
    return {
      error: "Momentum must be in the interval [0, 1).",
    };
  }

  let response: Response;

  try {
    response = await experimentFetch("", {
      method: "POST",

      body: JSON.stringify({
        name,
        description,
        parameters,
      }),
    });
  } catch {
    return {
      error: "Unable to connect to the server.",
    };
  }

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    return {
      error:
        response.status === 422
          ? "Invalid parameters for the selected algorithm."
          : "Unable to run the experiment.",
    };
  }

  const experiment: Experiment =
    await response.json();

  revalidatePath("/experiments");
  revalidatePath("/dashboard");

  redirect(`/experiments/${experiment.id}`);
}
