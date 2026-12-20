import { runScheduledTransitions } from "@/lib/scheduled/transitions";

// Vercel Cron calls it with the secret in the Authorization header.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }

  return Response.json(await runScheduledTransitions());
}
