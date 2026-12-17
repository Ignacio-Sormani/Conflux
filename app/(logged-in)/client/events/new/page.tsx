import { notFound } from "next/navigation";
import { EventForm } from "@/components/events/event-form";
import { canCreateEvents } from "@/lib/data/events";

export default async function NewEventPage() {
  if (!(await canCreateEvents())) notFound();
  return <EventForm />;
}
