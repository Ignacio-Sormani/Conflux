"use client";

import React from "react";
import { IUser } from "@/models/user";
import { UserRole } from "@/lib/enums";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  ShieldAlert,
  Building2,
  Power,
  UserCircle2,
  Mail,
  Calendar,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toggleUserStatus } from "@/lib/actions/users";
import { Pagination } from "@/components/ui/pagination";
import { MiniStatCard, MiniStatDivider } from "@/components/mini-stat-card";
import { SearchInput } from "@/components/search-input";
import { FilterChips, FilterGroup } from "@/components/filter-chips";
import { ListEmptyState } from "@/components/list-empty-state";
import {
  ListItem,
  ListItemAvatar,
  ListItemInfo,
  ListItemTitleRow,
  ListItemTitle,
  ListItemDetails,
  ListItemDetail,
  ListItemActions,
  ListItemAction,
} from "@/components/list-item";

interface UsersContentProps {
  data: IUser[];
}

export default function UsersContent({ data }: UsersContentProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const PAGE_SIZE = 10;

  // The page belongs to the filters it was picked with, so changing a filter
  // goes back to the first page without an extra render.
  const filterKey = `${searchTerm}|${roleFilter}|${statusFilter}`;
  const [pagination, setPagination] = React.useState({ key: filterKey, page: 1 });
  const currentPage = pagination.key === filterKey ? pagination.page : 1;
  const setCurrentPage = (page: number) => setPagination({ key: filterKey, page });

  const totalUsers = data.length;
  const activeUsers = data.filter((u) => u.isActive).length;
  const inactiveUsers = totalUsers - activeUsers;
  const adminCount = data.filter((u) => u.role === UserRole.ADMIN).length;
  const clientCount = data.filter((u) => u.role === UserRole.CLIENT).length;
  const superadminCount = data.filter(
    (u) => u.role === UserRole.SUPERADMIN
  ).length;

  const filteredUsers = data.filter((user) => {
    const matchesSearch =
      user.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.isActive) ||
      (statusFilter === "inactive" && !user.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleToggleStatus = async (id: string) => {
    await toggleUserStatus(id);
    router.refresh();
  };

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case UserRole.SUPERADMIN:
        return "error";
      case UserRole.ADMIN:
        return "default";
      case UserRole.CLIENT:
        return "ghost";
      default:
        return "outline";
    }
  };

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case UserRole.SUPERADMIN:
        return "Superadmin";
      case UserRole.ADMIN:
        return "Admin";
      case UserRole.CLIENT:
        return "Cliente";
      default:
        return role;
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case UserRole.SUPERADMIN:
        return ShieldAlert;
      case UserRole.ADMIN:
        return Shield;
      case UserRole.CLIENT:
        return UserCircle2;
      default:
        return UserCircle2;
    }
  };

  const hasActiveFilters = roleFilter !== "all" || statusFilter !== "all";
  const activePercent =
    totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;

  const filterGroups: FilterGroup[] = [
    {
      label: "Rol",
      value: roleFilter,
      onChange: setRoleFilter,
      options: [
        { value: "all", label: "Todos" },
        { value: UserRole.CLIENT, label: "Clientes" },
        { value: UserRole.ADMIN, label: "Admins" },
        { value: UserRole.SUPERADMIN, label: "Superadmins" },
      ],
    },
    {
      label: "Estado",
      value: statusFilter,
      onChange: setStatusFilter,
      options: [
        { value: "all", label: "Todos" },
        { value: "active", label: "Activos" },
        { value: "inactive", label: "Inactivos" },
      ],
    },
  ];

  const clearAllFilters = () => {
    setRoleFilter("all");
    setStatusFilter("all");
    setSearchTerm("");
  };

  const getUserActions = (user: IUser): ListItemAction[] => [
    {
      label: "Ver detalles",
      icon: UserCircle2,
      onClick: () => {},
    },
    {
      label: "Editar usuario",
      icon: Shield,
      onClick: () => {},
    },
    {
      label: user.isActive ? "Desactivar" : "Activar",
      icon: Power,
      onClick: () => handleToggleStatus(user.id),
      variant: user.isActive ? "danger" : "success",
      separator: true,
    },
  ];

  return (
    <div className="space-y-5 md:space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
          Usuarios
        </h1>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <MiniStatCard
          icon={Users}
          value={totalUsers}
          label="Total"
          color="primary"
        />
        <MiniStatCard
          icon={UserCheck}
          value={activeUsers}
          label={`Activos (${activePercent}%)`}
          color="success"
          valueColor="text-success-600"
        />
        <MiniStatCard
          icon={UserX}
          value={inactiveUsers}
          label="Inactivos"
          color="neutral"
          valueColor="text-neutral-600"
        />
        <MiniStatDivider />
        <MiniStatCard
          icon={ShieldAlert}
          value={superadminCount}
          label="Superadmins"
          color="error"
        />
        <MiniStatCard
          icon={Shield}
          value={adminCount}
          label="Admins"
          color="secondary"
        />
        <MiniStatCard
          icon={UserCircle2}
          value={clientCount}
          label="Clientes"
          color="neutral"
        />
      </section>

      <section className="space-y-2.5">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar nombre o email..."
        />
        <FilterChips
          groups={filterGroups}
          hasActiveFilters={hasActiveFilters}
          onClear={() => {
            setRoleFilter("all");
            setStatusFilter("all");
          }}
          resultText={`${filteredUsers.length} de ${totalUsers}`}
        />
      </section>

      <section className="rounded-2xl bg-white p-2 ring-1 ring-neutral-200 sm:p-3">
          <div className="space-y-1.5">
            {filteredUsers.length === 0 ? (
              <ListEmptyState
                icon={Users}
                title="No se encontraron usuarios"
                description="Intentá ajustar los filtros o el término de búsqueda."
                onClearFilters={hasActiveFilters ? clearAllFilters : undefined}
              />
            ) : (
              paginatedUsers.map((user) => {
                const RoleIcon = getRoleIcon(user.role);
                return (
                  <ListItem key={user.id}>
                    <ListItemAvatar
                      initials={`${user.firstname[0]}${user.lastname[0]}`}
                      showStatus
                      isActive={user.isActive}
                    />
                    <ListItemInfo>
                      <ListItemTitleRow>
                        <ListItemTitle>
                          {user.firstname} {user.lastname}
                        </ListItemTitle>
                        <Badge
                          variant={getRoleBadgeVariant(user.role)}
                          size="sm"
                          className="hidden gap-0.5 rounded px-1 py-0 text-[9px] leading-4 sm:inline-flex"
                        >
                          <RoleIcon className="h-2 w-2" />
                          {getRoleLabel(user.role)}
                        </Badge>
                      </ListItemTitleRow>
                      <ListItemDetails>
                        <ListItemDetail icon={Mail}>
                          {user.email}
                        </ListItemDetail>
                        {user.administration && (
                          <ListItemDetail
                            icon={Building2}
                            className="hidden md:flex"
                          >
                            <span className="max-w-[140px] truncate">
                              {user.administration.name}
                            </span>
                          </ListItemDetail>
                        )}
                        <ListItemDetail
                          icon={Calendar}
                          className="hidden lg:flex"
                        >
                          {new Date(user.createdAt).toLocaleDateString(
                            "es-AR",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </ListItemDetail>
                      </ListItemDetails>
                    </ListItemInfo>

                    <Badge
                      variant={getRoleBadgeVariant(user.role)}
                      size="sm"
                      className="gap-0.5 rounded px-1 py-0 text-[9px] leading-4 sm:hidden"
                    >
                      <RoleIcon className="h-2 w-2" />
                      {getRoleLabel(user.role)}
                    </Badge>

                    <ListItemActions actions={getUserActions(user)} />
                  </ListItem>
                );
              })
            )}
          </div>

          {filteredUsers.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredUsers.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="usuarios"
              className="mt-3 border-t border-neutral-100 pt-2.5"
            />
          )}
      </section>
    </div>
  );
}
