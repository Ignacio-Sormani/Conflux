"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, KeyRound, Search, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { InvitationStatusBadge } from "@/components/events/invitation-status-badge";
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
import { Input } from "@/components/ui/input";
import { DialogIcon } from "@/components/work-screen/dialog-icon";
import { DETAIL_TABLE } from "@/components/work-screen/info-row";
import { ListFooter } from "@/components/work-screen/list-footer";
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

// The search results show a fixed number of guests per page, so the card never scrolls.
const PAGE_SIZE = 8;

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
  const [page, setPage] = useState(0);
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
    startSearching(async () => {
      setMatches(await searchGuestsByName(panel.eventId, name));
      setPage(0);
    });
  }

  function checkInMatch(guestId: string) {
    startCheckingIn(async () => {
      handleResult(await checkInGuest(guestId), () => {});
      setMatches(await searchGuestsByName(panel.eventId, name));
    });
  }

  const pageCount = Math.max(1, Math.ceil((matches?.length ?? 0) / PAGE_SIZE));
  const visibleMatches = matches?.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE) ?? [];
  const progress = panel.confirmed > 0 ? Math.round((panel.checkedIn / panel.confirmed) * 100) : 0;

  return (
    <div className="flex flex-1 flex-col gap-5">
      {panel.opensAt ? (
        <section className="flex-1 rounded-2xl bg-white p-5 text-sm text-neutral-700 ring-1 ring-neutral-200 sm:p-6">
          La acreditación se habilita el {formatEventDate(panel.opensAt)}.
        </section>
      ) : (
        <div className="grid flex-1 gap-5 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <SectionCard icon={KeyRound} title="Por código">
          <form onSubmit={submitCode} noValidate className="space-y-2">
            <div className="flex flex-col gap-2">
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
                className="uppercase"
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

        <SectionCard icon={Search} title="Por nombre" className="flex flex-col">
          <div className="flex flex-1 flex-col gap-3">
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
              <>
              <div className="flex-1 overflow-x-auto">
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
                    {visibleMatches.map((guest) => (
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
              <div className="-mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
                <ListFooter
                  shown={visibleMatches.length}
                  total={matches.length}
                  noun="invitados"
                  page={page}
                  pageCount={pageCount}
                  onPageChange={setPage}
                />
              </div>
              </>
            )}
          </div>
        </SectionCard>
        </div>
      )}

      <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-neutral-200 sm:flex-row sm:items-center sm:gap-6 sm:px-5">
        <div className="flex items-center gap-3 sm:w-72 sm:shrink-0">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-100 text-success-600">
            <UserCheck className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-neutral-700">
              Acreditados:{" "}
              <span className="font-heading text-xl font-bold text-neutral-900 tabular-nums">{panel.checkedIn}</span> de{" "}
              {panel.confirmed} confirmados
            </p>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
              <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
        {panel.lastEntry && (
          <div className="border-neutral-100 sm:border-l sm:pl-6">
            <LastEntry guest={panel.lastEntry} />
          </div>
        )}
      </section>

      <AlertDialog open={block !== null} onOpenChange={(open) => !open && setBlock(null)}>
        <AlertDialogContent>
          {block && (
            <>
              <AlertDialogHeader>
                <DialogIcon icon={AlertTriangle} tone="warning" />
                <AlertDialogTitle>No se pudo acreditar</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-3">
                    <BlockMessage block={block} />
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Volver</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
