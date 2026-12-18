"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { FormMessage } from "@/components/profile/form-message";
import { authorName } from "@/components/support/support-labels";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResponse } from "@/lib/actions/types";
import type { ClientMessageItem } from "@/lib/data/support";
import { formatTime } from "@/lib/date-format";
import { MessageAuthor } from "@/lib/enums";
import { cn } from "@/lib/utils";
import { DESCRIPTION_MAX_LENGTH, formErrors, supportMessageSchema } from "@/lib/validations";

interface ConversationMessagesProps {
  messages: ClientMessageItem[];
  // Shown under the last message when the assistant offers to talk to a person.
  offer?: React.ReactNode;
}

export function ConversationMessages({ messages, offer }: ConversationMessagesProps) {
  return (
    <ol className="space-y-3">
      {messages.map((message, index) => (
        <li
          key={message.id}
          className={cn(
            "rounded-xl p-3 text-sm",
            message.author === MessageAuthor.CLIENT ? "bg-primary-50 ring-1 ring-primary-100" : "bg-neutral-50"
          )}
        >
          <p className="font-semibold text-neutral-900">
            {authorName(message.author, "Vos")}{" "}
            <span className="font-normal text-neutral-500 tabular-nums">({formatTime(message.createdAt)})</span>
          </p>
          <p className="mt-1 whitespace-pre-line text-neutral-700">{message.text}</p>
          {message.articles.map((article) => (
            <p key={article.id} className="mt-2 text-neutral-700">
              Artículo:{" "}
              <Link href={`/help/${article.id}`} className="font-medium text-primary-700 hover:underline">
                {article.title}
              </Link>
            </p>
          ))}
          {index === messages.length - 1 && offer && <div className="mt-3">{offer}</div>}
        </li>
      ))}
    </ol>
  );
}

interface MessageFormProps {
  action: (prevState: unknown, formData: FormData) => Promise<ActionResponse>;
  // Missing for a new query, which is registered with its first message.
  queryId?: string;
}

export function MessageForm({ action, queryId }: MessageFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const error = clientErrors.text ?? state?.errors?.text;

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(supportMessageSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={validateFields} noValidate className="space-y-2">
      {queryId && <input type="hidden" name="queryId" value={queryId} />}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Textarea
          name="text"
          aria-label="Mensaje"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "text-error" : undefined}
          variant={error ? "error" : undefined}
          defaultValue={state?.fields?.text ?? ""}
          placeholder="Escribí tu mensaje..."
          maxLength={DESCRIPTION_MAX_LENGTH}
          rows={2}
          className="flex-1"
        />
        <Button type="submit" disabled={isPending} loading={isPending} className="w-full sm:w-auto">
          Enviar
        </Button>
      </div>
      {error && (
        <p id="text-error" className="text-xs font-medium text-error-600">
          {error}
        </p>
      )}
      {!state?.errors && <FormMessage state={state} />}
    </form>
  );
}
