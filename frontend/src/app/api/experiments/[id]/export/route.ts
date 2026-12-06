import {
  experimentFetch,
  parseExperimentId,
} from "@/lib/experiments";


interface Context {
  params: Promise<{
    id: string;
  }>;
}


export async function GET(
  request: Request,
  { params }: Context
) {
  const routeParams = await params;

  const id = parseExperimentId(routeParams.id);

  if (id === null) {
    return new Response(
      "Experiment not found",
      { status: 404 }
    );
  }

  let response: Response;

  try {
    response = await experimentFetch(
      `/${id}/export`
    );
  } catch {
    return new Response(
      "Backend unavailable",
      { status: 502 }
    );
  }

  if (response.status === 401) {
    return Response.redirect(
      new URL("/login", request.url)
    );
  }

  if (!response.ok) {
    return new Response(
      "Unable to export experiment",
      {
        status: response.status,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return new Response(response.body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",

      "Content-Disposition":
        `attachment; filename="experiment-${id}.csv"`,

      "Cache-Control": "private, no-store",
    },
  });
}