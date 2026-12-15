"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { Eye, Search, Shield, ShieldAlert, UserCheck, UserRound, UserX } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserInitials } from "@/components/user-initials";
import { ActionButton } from "@/components/work-screen/action-button";
import { ListFooter } from "@/components/work-screen/list-footer";
import { StatCard } from "@/components/work-screen/stat-card";
import { StatusBadge } from "@/components/work-screen/status-badge";
import { PlanBadge, RoleBadge } from "@/components/users/user-badges";
import { UserDetailDialog } from "@/components/users/user-detail-dialog";
import { UserStatusDialog } from "@/components/users/user-status-dialog";
import { toggleUserStatus } from "@/lib/actions/users";
import type { ManagedUser } from "@/lib/data/users";
import { formatShortDate } from "@/lib/date-format";
import { UserRole } from "@/lib/enums";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const ALL = "all";

const ROLE_FILTERS = [ALL, UserRole.CLIENT, UserRole.ADMIN, UserRole.SUPERADMIN] as const;
type RoleFilter = (typeof ROLE_FILTERS)[number];
const ROLE_FILTER_LABELS: Record<RoleFilter, string> = {
  [ALL]: "Todos los roles",
  [UserRole.CLIENT]: "Clientes",
  [UserRole.ADMIN]: "Administradores",
  [UserRole.SUPERADMIN]: "Super Admin",
};

function fullName(user: ManagedUser) {
  return `${user.firstname} ${user.lastname}`;
}

function matchesSearch(user: ManagedUser, search: string) {
  const needle = search.trim().toLowerCase();
  return fullName(user).toLowerCase().includes(needle) || user.email.includes(needle);
}

function UserAvatar({ user }: { user: ManagedUser }) {
  return (
    <span className="relative shrink-0">
      <UserInitials
        firstname={user.firstname}
        lastname={user.lastname}
        className={cn(!user.isActive && "from-neutral-300 to-neutral-400")}
      />
      <span
        role="img"
        aria-label={user.isActive ? "Activo" : "Inactivo"}
        title={user.isActive ? "Activo" : "Inactivo"}
        className={cn(
          "absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-white",
          user.isActive ? "bg-success-500" : "bg-neutral-400"
        )}
      />
    </span>
  );
}

// The plan of a client or the administration of an administrator.
function AffiliationCell({ user }: { user: ManagedUser }) {
  if (user.role === UserRole.CLIENT) {
    return user.subscription ? (
      <PlanBadge plan={user.subscription.plan} muted={!user.isActive} />
    ) : (
      <span className="text-neutral-400">Sin plan</span>
    );
  }
  if (user.administration) {
    return (
      <span className={cn("block truncate", user.isActive && "text-neutral-700")}>{user.administration.name}</span>
    );
  }
  return <span className="text-neutral-400">—</span>;
}

// A row whose status change is still being saved.
type UserRow = ManagedUser & { pending?: boolean };

interface RowActionsProps {
  user: UserRow;
  onView: (user: ManagedUser) => void;
  onToggle: (user: ManagedUser) => void;
  align?: "center" | "end";
}

function RowActions({ user, onView, onToggle, align = "end" }: RowActionsProps) {
  const name = fullName(user);
  const pending = user.pending ?? false;

  return (
    <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
      {/* An account pending activation is activated only by its owner, with the emailed code. */}
      {user.role !== UserRole.SUPERADMIN &&
        !user.isPendingActivation &&
        (user.isActive ? (
          <ActionButton
            label="Desactivar"
            ariaLabel={`Desactivar a ${name}`}
            icon={UserX}
            tone="error"
            pending={pending}
            onClick={() => onToggle(user)}
          />
        ) : (
          <ActionButton
            label="Activar"
            ariaLabel={`Activar a ${name}`}
            icon={UserCheck}
            tone="success"
            pending={pending}
            onClick={() => onToggle(user)}
          />
        ))}
      <ActionButton
        label="Ver detalle"
        ariaLabel={`Ver el detalle de ${name}`}
        icon={Eye}
        tone="primary"
        onClick={() => onView(user)}
      />
    </span>
  );
}

export function UsersView({ users: savedUsers }: { users: ManagedUser[] }) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [userToConfirm, setUserToConfirm] = useState<ManagedUser | null>(null);
  const [isPending, startTransition] = useTransition();

  // The row shows the new status at once; if the server rejects it, it goes back
  // to the saved one when the transition ends.
  const [users, showStatusChange] = useOptimistic<UserRow[], string>(savedUsers, (current, userId) =>
    current.map((user) => (user.id === userId ? { ...user, isActive: !user.isActive, pending: true } : user))
  );

  const counts = { active: 0, [UserRole.CLIENT]: 0, [UserRole.ADMIN]: 0, [UserRole.SUPERADMIN]: 0 };
  for (const user of users) {
    if (user.isActive) counts.active++;
    counts[user.role]++;
  }
  const filtered = users.filter((user) => {
    if (roleFilter !== ALL && user.role !== roleFilter) return false;
    if (statusFilter === "active" && !user.isActive) return false;
    if (statusFilter === "inactive" && user.isActive) return false;
    if (search && !matchesSearch(user, search)) return false;
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  // The detail reads the user from the list, so it shows the new status after a change.
  const detailUser = users.find((user) => user.id === detailId) ?? null;

  function changeStatus(user: ManagedUser) {
    setUserToConfirm(null);
    startTransition(async () => {
      showStatusChange(user.id);
      const result = await toggleUserStatus(user.id);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  const handleToggle = (user: ManagedUser) => setUserToConfirm(user);

  const openDetail = (user: ManagedUser) => setDetailId(user.id);

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Usuarios</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={UserRound}
          iconClass="bg-primary-100 text-primary-600"
          label="Clientes"
          value={counts[UserRole.CLIENT]}
        />
        <StatCard
          icon={Shield}
          iconClass="bg-secondary-100 text-secondary-600"
          label="Administradores"
          value={counts[UserRole.ADMIN]}
        />
        <StatCard
          icon={ShieldAlert}
          iconClass="bg-gradient-to-br from-primary-500 to-secondary-500 text-white"
          label="Super Admin"
          value={counts[UserRole.SUPERADMIN]}
        />
        <StatCard
          icon={UserCheck}
          iconClass="bg-success-100 text-success-600"
          label="Activos"
          value={counts.active}
          caption={`de ${users.length}`}
        />
      </div>

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_minmax(0,13rem)_minmax(0,13rem)]">
          <label className="relative sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Buscar por nombre o email</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar por nombre o email..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
            />
          </label>
          <Select
            value={roleFilter}
            onValueChange={(value) => {
              setRoleFilter(value as RoleFilter);
              setPage(0);
            }}
          >
            <SelectTrigger aria-label="Filtrar por rol" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLE_FILTERS.map((role) => (
                <SelectItem key={role} value={role} className="min-h-10">
                  {ROLE_FILTER_LABELS[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value);
              setPage(0);
            }}
          >
            <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">Todos los estados</SelectItem>
              <SelectItem value="active" className="min-h-10">Activos</SelectItem>
              <SelectItem value="inactive" className="min-h-10">Inactivos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
            <table className="hidden w-full table-fixed text-sm lg:table">
              <thead className="bg-neutral-50">
                <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                  <th>Usuario</th>
                  <th className="w-[24%]">Email</th>
                  <th className="w-36">Rol</th>
                  <th className="w-32">Estado</th>
                  <th className="hidden w-56 xl:table-cell">Administración / Plan</th>
                  <th className="hidden w-32 2xl:table-cell">Alta</th>
                  <th className="w-32">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visible.map((user) => (
                  <tr
                    key={user.id}
                    className={cn(
                      "text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left",
                      !user.isActive && "text-neutral-400"
                    )}
                  >
                    <td>
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar user={user} />
                        <p className={cn("truncate font-medium", user.isActive && "text-neutral-900")}>
                          {fullName(user)}
                        </p>
                      </div>
                    </td>
                    <td className={cn("truncate", user.isActive && "text-neutral-700")}>{user.email}</td>
                    <td>
                      <RoleBadge role={user.role} muted={!user.isActive} />
                    </td>
                    <td>
                      <StatusBadge isActive={user.isActive} pendingActivation={user.isPendingActivation} />
                    </td>
                    <td className="hidden xl:table-cell">
                      <AffiliationCell user={user} />
                    </td>
                    <td
                      className={cn(
                        "hidden whitespace-nowrap tabular-nums 2xl:table-cell",
                        user.isActive && "text-neutral-700"
                      )}
                    >
                      {formatShortDate(user.createdAt)}
                    </td>
                    <td>
                      <RowActions user={user} onView={openDetail} onToggle={handleToggle} align="center" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-neutral-100 lg:hidden">
              {visible.map((user) => (
                <li
                  key={user.id}
                  className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50"
                >
                  <span className="pt-0.5">
                    <UserAvatar user={user} />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "truncate text-sm font-semibold",
                          user.isActive ? "text-neutral-900" : "text-neutral-400"
                        )}
                      >
                        {fullName(user)}
                      </p>
                      <p className="truncate text-xs text-neutral-500">{user.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-neutral-500">
                      <RoleBadge role={user.role} muted={!user.isActive} />
                      <StatusBadge isActive={user.isActive} pendingActivation={user.isPendingActivation} />
                      {user.subscription && <PlanBadge plan={user.subscription.plan} muted={!user.isActive} />}
                      {user.administration && (
                        <span className="max-w-full truncate">{user.administration.name}</span>
                      )}
                      <span className="whitespace-nowrap">Alta {formatShortDate(user.createdAt)}</span>
                    </div>
                  </div>
                  <RowActions user={user} onView={openDetail} onToggle={handleToggle} />
                </li>
              ))}
            </ul>
        </div>

        <ListFooter
          shown={visible.length}
          total={filtered.length}
          noun={roleFilter === ALL ? "usuarios" : ROLE_FILTER_LABELS[roleFilter].toLowerCase()}
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </section>

      <UserDetailDialog
        user={detailUser}
        isPending={isPending}
        onToggle={handleToggle}
        onClose={() => setDetailId(null)}
      />
      <UserStatusDialog
        user={userToConfirm}
        isPending={isPending}
        onConfirm={changeStatus}
        onClose={() => setUserToConfirm(null)}
      />
    </div>
  );
}
