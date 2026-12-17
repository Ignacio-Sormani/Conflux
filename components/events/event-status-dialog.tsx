"use client";

import { useCallback, useState, useTransition } from "react";
import { AlertTriangle, CalendarCheck, Flag, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DialogIcon, type DialogTone } from "@/components/work-screen/dialog-icon";
import { cancelEvent, confirmEvent, finalizeEvent } from "@/lib/actions/events";
import { EventStatus } from "@/lib/enums";

export type EventStatusChange = "confirm" | "cancel" | "finalize";

const CHANGES: Record<
  EventStatusChange,
  { title: string; verb: string; icon: LucideIcon; tone: DialogTone; variant: "success" | "destructive" | "gradient" }
> = {
  confirm: {
    title: "Confirmar evento",
    verb: "confirmar",
    icon: CalendarCheck,
    tone: "success",
    variant: "success",
  },
  cancel: {
    title: "Cancelar evento",
    verb: "cancelar",
    icon: AlertTriangle,
    tone: "error",
    variant: "destructive",
  },
  finalize: {
    title: "Finalizar evento",
    verb: "finalizar",
    icon: Flag,
    tone: "primary",
    variant: "gradient",
  },
};

export interface EventStatusTarget {
  id: string;
  name: string;
  status: EventStatus;
}

const STATUS_ACTIONS = { confirm: confirmEvent, cancel: cancelEvent, finalize: finalizeEvent };

// Opens the confirmation of a status change and applies it, in Mis Eventos and in the summary.
export function useEventStatusChange() {
  const [target, setTarget] = useState<{ event: EventStatusTarget; change: EventStatusChange } | null>(null);
  const [isPending, startTransition] = useTransition();

  const open = useCallback((event: EventStatusTarget, change: EventStatusChange) => setTarget({ event, change }), []);
  const close = useCallback(() => setTarget(null), []);

  function apply(event: EventStatusTarget, change: EventStatusChange) {
    startTransition(async () => {
      const result = await STATUS_ACTIONS[change](event.id);
      if (result.success) {
        toast.success(result.message);
        setTarget(null);
      } else {
        toast.error(result.message);
      }
    });
  }

  const dialog = (
    <EventStatusDialog
      event={target?.event ?? null}
      change={target?.change ?? "confirm"}
      isPending={isPending}
      onConfirm={apply}
      onClose={close}
    />
  );
  return { open, dialog };
}

interface EventStatusDialogProps {
  event: EventStatusTarget | null;
  change: EventStatusChange;
  isPending: boolean;
  onConfirm: (event: EventStatusTarget, change: EventStatusChange) => void;
  onClose: () => void;
}

function EventStatusDialog({ event, change, isPending, onConfirm, onClose }: EventStatusDialogProps) {
  const { title, verb, icon, tone, variant } = CHANGES[change];

  return (
    <AlertDialog open={event !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        {event && (
          <>
            <AlertDialogHeader>
              <DialogIcon icon={icon} tone={tone} />
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="space-y-3">
                  <p>
                    Estás a punto de {verb} &quot;{event.name}&quot;.
                  </p>
                  {change === "confirm" && (
                    <>
                      <p>La fecha, el horario y el lugar quedarán fijos.</p>
                      <p>Se habilitarán la página del evento, los envíos a los invitados y el registro de sus respuestas.</p>
                      <p>La confirmación es irreversible.</p>
                    </>
                  )}
                  {change === "cancel" && (
                    <>
                      {event.status === EventStatus.CONFIRMED && (
                        <p>Se avisará por correo a los invitados confirmados.</p>
                      )}
                      <p>La cancelación es irreversible.</p>
                    </>
                  )}
                  {change === "finalize" && <p>Sus datos ya no podrán modificarse.</p>}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Volver</AlertDialogCancel>
              <Button
                type="button"
                variant={variant}
                disabled={isPending}
                loading={isPending}
                onClick={() => onConfirm(event, change)}
              >
                {title}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
