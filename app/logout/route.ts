import type { NextRequest } from "next/server";
import { signOut } from "@/auth";
import { getCallbackPath } from "@/lib/auth-utils";

// A page cannot clear the session cookie, so the proxy sends an account that is
// no longer active here. From a public page it goes back there without a
// session; otherwise, to the login page. Only a path of this site is accepted.
export async function GET(request: NextRequest) {
  const next = getCallbackPath(request.nextUrl.searchParams.get("next"));
  await signOut({ redirectTo: next ?? "/login" });
}
