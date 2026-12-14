import ActivateAccountForm from "@/components/activate-account-form";
import { getCallbackPath } from "@/lib/auth-utils";

export default async function ActivateAccountPage({
  searchParams,
}: {
  searchParams: Promise<{
    email?: string | string[];
    created?: string | string[];
    callbackUrl?: string | string[];
  }>;
}) {
  const { email, created, callbackUrl } = await searchParams;
  const callbackPath = getCallbackPath(callbackUrl);

  return (
    <ActivateAccountForm
      email={typeof email === "string" ? email : undefined}
      justCreated={created === "1"}
      loginHref={callbackPath ? `/login?callbackUrl=${encodeURIComponent(callbackPath)}` : "/login"}
    />
  );
}
