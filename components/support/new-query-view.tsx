import { MessagesSquare } from "lucide-react";
import { SupportBackLink } from "@/components/support/client-query-view";
import { MessageForm } from "@/components/support/conversation";
import { SectionCard } from "@/components/work-screen/section-card";
import { startQuery } from "@/lib/actions/support";

// CU-004-002: the empty conversation; the query is registered with its first message.
export function NewQueryView() {
  return (
    <div className="space-y-5">
      <SupportBackLink />
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Nueva consulta</h1>
      <SectionCard icon={MessagesSquare} title="Conversación">
        <MessageForm action={startQuery} />
      </SectionCard>
    </div>
  );
}
