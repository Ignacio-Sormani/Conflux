"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, KeyRound, Search, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { InvitationStatusBadge } from "@/components/events/invitation-status-badge";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DETAIL_TABLE } from "@/components/work-screen/info-row";
import { SectionCard } from "@/components/work-screen/section-card";
import {
  checkInByCode,
  checkInGuest,
  searchGuestsByName,
  type CheckInBlock,
  type CheckInMatch,
  type CheckInResult,
} from "@/lib/actions/check-in";
import type { CheckInPanel, CheckedInGuest } from "@/lib/data/check-in";
import { formatEventDate, formatTime } from "@/lib/date-format";
import { InvitationStatus } from "@/lib/enums";

function fullName(guest: { firstname?: string; lastname?: string }) {
  return `${guest.firstname ?? ""} ${guest.lastname ?? ""}`.trim();
}

function BlockMessage({ block }: { block: CheckInBlock }) {
  const name = fullName(block);
  switch (block.reason) {
    case "USED":
      return (
        <>
          <p>
            El código {block.code} ya fue usado.
            {block.checkedInAt && ` ${name} ingresó a las ${formatTime(block.checkedInAt)}.`}
          </p>
          <p>Cada código permite acreditar al invitado una sola vez.</p>
        </>
      );
    case "VOIDED":
      return (
        <p>
          El código {block.code} no es válido: {name} fue quitado de la lista de invitados.
        </p>
      );
    case "NOT_CONFIRMED":
      return (
        <>
          <p>{name} no confirmó su asistencia.</p>
          <p>Solo se acreditan invitados con la asistencia confirmada.</p>
        </>
      );
    default:
      return <p>El código {block.code} no es válido: no corresponde a ningún invitado del evento.</p>;
  }
}

function LastEntry({ guest }: { guest: CheckedInGuest }) {
  return (
    <p className="text-sm text-neutral-700">
      Último ingreso: <span className="font-semibold text-neutral-900">{fullName(guest)}</span>
      {guest.description && ` (${guest.description})`} a las {formatTime(guest.checkedInAt)}
    </p>
  );
}

// CU-003-009 and CU-003-013, prototypes P-008 and P-009.
export function CheckInView({ panel }: { panel: CheckInPanel }) {
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string>();
  const [name, setName] = useState("");
  const [matches, setMatches] = useState<CheckInMatch[] | null>(null);
  const [block, setBlock] = useState<CheckInBlock | null>(null);
  const [isCheckingIn, startCheckingIn] = useTransition();
  const [isSearching, startSearching] = useTransition();

  function handleResult(result: CheckInResult, onSuccess: () => void) {
    if (result.success) onSuccess();
    else if ("blocked" in result) setBlock(result.blocked);
    else toast.error(result.message);
  }

  function submitCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!code.trim()) {
      setCodeError("Ingresá el código del invitado");
      return;
    }
    setCodeError(undefined);
    startCheckingIn(async () => {
      handleResult(await checkInByCode(panel.eventId, code), () => setCode(""));
    });
  }

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startSearching(async () => setMatches(await searchGuestsByName(panel.eventId, name)));
  }

  function checkInMatch(guestId: string) {
    startCheckingIn(async () => {
      handleResult(await checkInGuest(guestId), () => {});
      setMatches(await searchGuestsByName(panel.eventId, name));
    });
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-success-100 text-success-600">
            <UserCheck className="size-5" />
          </span>
          <p className="text-sm text-neutral-700">
            Acreditados:{" "}
            <span className="font-heading text-2xl font-bold text-neutral-900 tabular-nums">{panel.checkedIn}</span> de{" "}
            {panel.confirmed} confirmados
          </p>
        </div>
      </section>

      {panel.opensAt ? (
        <section className="rounded-2xl bg-white p-5 text-sm text-neutral-700 ring-1 ring-neutral-200 sm:p-6">
          La acreditación se habilita el {formatEventDate(panel.opensAt)}.
        </section>
      ) : (
        <>
        <SectionCard icon={KeyRound} title="Por código">
          <form onSubmit={submitCode} noValidate className="space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Código del invitado"
                aria-label="Código del invitado"
                aria-invalid={codeError ? true : undefined}
                aria-describedby={codeError ? "code-error" : undefined}
                variant={codeError ? "error" : undefined}
                maxLength={6}
                autoComplete="off"
                className="uppercase sm:max-w-60"
              />
              <Button type="submit" variant="gradient" disabled={isCheckingIn} loading={isCheckingIn}>
                Acreditar
              </Button>
            </div>
            {codeError && (
              <p id="code-error" className="text-sm text-error-600">
                {codeError}
              </p>
            )}
          </form>
        </SectionCard>

        <SectionCard icon={Search} title="Por nombre">
          <div className="space-y-3">
            <form onSubmit={search} className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative sm:max-w-80 sm:flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
                  <Input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Buscar por nombre..."
                    aria-label="Buscar por nombre"
                    className="pl-9"
                  />
                </div>
                <Button type="submit" variant="outline" disabled={isSearching} loading={isSearching}>
                  Buscar
                </Button>
              </div>
            </form>

            {matches && (
              <div className="overflow-x-auto">
                <table className={DETAIL_TABLE}>
                  <thead className="border-b border-neutral-200">
                    <tr>
                      <th>Nombre</th>
                      <th className="hidden sm:table-cell">Descripción</th>
                      <th className="w-40 !text-center">Estado</th>
                      <th className="w-32 !text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {matches.map((guest) => (
                      <tr key={guest.id}>
                        <td className="font-medium text-neutral-900">{fullName(guest)}</td>
                        <td className="hidden text-neutral-700 sm:table-cell">{guest.description}</td>
                        <td className="text-center">
                          <InvitationStatusBadge status={guest.status} />
                          {guest.checkedInAt && (
                            <span className="ml-1 text-xs text-neutral-600 tabular-nums">{formatTime(guest.checkedInAt)}</span>
                          )}
                        </td>
                        <td className="text-center">
                          {guest.status === InvitationStatus.CONFIRMED && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isCheckingIn}
                              aria-label={`Acreditar a ${fullName(guest)}`}
                              onClick={() => checkInMatch(guest.id)}
                            >
                              Acreditar
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </SectionCard>
        </>
      )}

      {panel.lastEntry && (
        <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
          <LastEntry guest={panel.lastEntry} />
        </section>
      )}

      <AlertDialog open={block !== null} onOpenChange={(open) => !open && setBlock(null)}>
        <AlertDialogContent>
          {block && (
            <>
              <AlertDialogHeader>
                <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-error-50 text-error-600 sm:mx-0">
                  <AlertTriangle className="size-6" />
                </div>
                <AlertDialogTitle>No se pudo acreditar</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-3">
                    <BlockMessage block={block} />
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button type="button" variant="gradient" onClick={() => setBlock(null)}>
                  Volver
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
