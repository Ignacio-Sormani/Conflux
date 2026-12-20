import { redirect } from "next/navigation";

// Every real route matches first, so only an address the app does not have reaches here.
export default function UnknownRoutePage() {
  redirect("/");
}
