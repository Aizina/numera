"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  experimentFetch,
  type Experiment,
} from "@/lib/experiments";


function readText(
  formData: FormData,
  key: string
): string {
  return String(
    formData.get(key) ?? ""
  ).trim();
}


function readNumber(
  formData: FormData,
  key: string
): number {
  const value = readText(formData, key);

  return value === ""
    ? Number.NaN
    : Number(value);
}


function redirectWithError(
  path: string,
  message: string
): never {
  redirect(
    `${path}?error=${encodeURIComponent(message)}`
  );
}


async function mutate(
  path: string,
  method: string,
  body: object | undefined,
  returnPath: string
): Promise<Response> {
  let response: Response;

  try {
    response = await experimentFetch(path, {
      method,
      body:
        body === undefined
          ? undefined
          : JSON.stringify(body),
    });
  } catch {
    redirectWithError(
      returnPath,
      "Unable to connect to the server."
    );
  }

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    const data = await response
      .json()
      .catch(() => null);

    const message =
      response.status < 500 &&
      typeof data?.detail === "string"
        ? data.detail
        : response.status === 422
          ? "Please check your experiment parameters."
          : "Unable to complete the operation.";

    redirectWithError(
      returnPath,
      message
    );
  }

  return response;
}


export async function createExperimentAction(
  formData: FormData
): Promise<void> {
  const response = await mutate(
    "",
    "POST",
    {
      name: readText(formData, "name"),

      description: readText(
        formData,
        "description"
      ),

      parameters: {
        initial_x: readNumber(
          formData,
          "initial_x"
        ),

        learning_rate: readNumber(
          formData,
          "learning_rate"
        ),

        max_iterations: readNumber(
          formData,
          "max_iterations"
        ),

        tolerance: readNumber(
          formData,
          "tolerance"
        ),
      },
    },
    "/experiments"
  );

  const experiment: Experiment =
    await response.json();

  revalidatePath("/experiments");
  revalidatePath("/dashboard");

  redirect(`/experiments/${experiment.id}`);
}


export async function updateExperimentAction(
  id: number,
  formData: FormData
): Promise<void> {
  await mutate(
    `/${id}`,
    "PUT",
    {
      name: readText(formData, "name"),

      description: readText(
        formData,
        "description"
      ),
    },
    `/experiments/${id}`
  );

  revalidatePath("/experiments");
  revalidatePath(`/experiments/${id}`);

  redirect(
    `/experiments/${id}?updated=1`
  );
}


export async function deleteExperimentAction(
  id: number
): Promise<void> {
  await mutate(
    `/${id}`,
    "DELETE",
    undefined,
    `/experiments/${id}`
  );

  revalidatePath("/experiments");
  revalidatePath(`/experiments/${id}`);
  revalidatePath("/dashboard");

  redirect("/experiments");
}


export async function rerunExperimentAction(
  id: number
): Promise<void> {
  const response = await mutate(
    `/${id}/rerun`,
    "POST",
    undefined,
    `/experiments/${id}`
  );

  const experiment: Experiment =
    await response.json();

  revalidatePath("/experiments");
  revalidatePath("/dashboard");

  redirect(
    `/experiments/${experiment.id}`
  );
}
