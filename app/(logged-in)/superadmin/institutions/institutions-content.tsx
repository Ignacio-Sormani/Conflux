"use client";

import React from "react";
import { IInstitution } from "@/models";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Plus,
  Users,
  CheckCircle2,
  XCircle,
  Edit,
  Eye,
  Power,
  MapPin,
  Phone,
  Calendar,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toggleInstitutionStatus } from "@/lib/actions/institutions";
import Link from "next/link";
import { MiniStatCard } from "@/components/mini-stat-card";
import { SearchInput } from "@/components/search-input";
import { FilterChips, FilterGroup } from "@/components/filter-chips";
import { ListEmptyState } from "@/components/list-empty-state";
import { Pagination } from "@/components/ui/pagination";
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

interface InstitutionsContentProps {
  data: IInstitution[];
}

export default function InstitutionsContent({
  data,
}: InstitutionsContentProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [currentPage, setCurrentPage] = React.useState(1);
  const PAGE_SIZE = 10;

  const totalInstitutions = data.length;
  const activeInstitutions = data.filter((i) => i.isActive).length;
  const inactiveInstitutions = totalInstitutions - activeInstitutions;
  const totalAdmins = data.reduce((sum, i) => sum + (i.admins?.length || 0), 0);

  const filteredInstitutions = data.filter((institution) => {
    const matchesSearch = institution.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && institution.isActive) ||
      (statusFilter === "inactive" && !institution.isActive);
    return matchesSearch && matchesStatus;
  });

  const paginatedInstitutions = filteredInstitutions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleToggleStatus = async (id: string) => {
    // Toggle status optimistically updates via revalidatePath in the action
    await toggleInstitutionStatus(id);
    router.refresh();
  };

  const hasActiveFilters = statusFilter !== "all";

  const activePercent =
    totalInstitutions > 0
      ? Math.round((activeInstitutions / totalInstitutions) * 100)
      : 0;

  const filterGroups: FilterGroup[] = [
    {
      label: "Estado",
      value: statusFilter,
      onChange: setStatusFilter,
      options: [
        { value: "all", label: "Todas" },
        { value: "active", label: "Activas" },
        { value: "inactive", label: "Inactivas" },
      ],
    },
  ];

  const clearAllFilters = () => {
    setStatusFilter("all");
    setSearchTerm("");
  };

  const getInstitutionActions = (
    institution: IInstitution
  ): ListItemAction[] => [
    {
      label: "Ver detalles",
      icon: Eye,
      onClick: () => router.push(`/superadmin/institutions/${institution.id}`),
    },
    {
      label: "Editar",
      icon: Edit,
      onClick: () =>
        router.push(`/superadmin/institutions/${institution.id}/edit`),
    },
    {
      label: institution.isActive ? "Desactivar" : "Activar",
      icon: Power,
      onClick: () => handleToggleStatus(institution.id),
      variant: institution.isActive ? "danger" : "success",
      separator: true,
    },
  ];

  return (
    <div className="space-y-4 pb-24 md:space-y-5 md:pb-6">
      {/* Header */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
          Instituciones
        </h1>
        <Link href="/superadmin/institutions/create">
          <Button variant="gradient" size="sm">
            <Plus className="mr-1.5 h-4 w-4" />
            Nueva Institución
          </Button>
        </Link>
      </section>

      {/* Compact Stats Strip */}
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <MiniStatCard
          icon={Building2}
          value={totalInstitutions}
          label="Total"
          color="primary"
        />
        <MiniStatCard
          icon={CheckCircle2}
          value={activeInstitutions}
          label={`Activas (${activePercent}%)`}
          color="success"
          valueColor="text-success-600"
        />
        <MiniStatCard
          icon={XCircle}
          value={inactiveInstitutions}
          label="Inactivas"
          color="neutral"
          valueColor="text-neutral-600"
        />
        <MiniStatCard
          icon={Users}
          value={totalAdmins}
          label="Total Admins"
          color="secondary"
        />
      </section>

      {/* Search & Inline Filters */}
      <section className="space-y-2.5">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar por nombre..."
        />
        <FilterChips
          groups={filterGroups}
          hasActiveFilters={hasActiveFilters}
          onClear={() => setStatusFilter("all")}
          resultText={`${filteredInstitutions.length} de ${totalInstitutions}`}
        />
      </section>

      {/* Institutions List Card */}
      <Card
        variant="elevated"
        className="overflow-visible border border-neutral-100"
      >
        <CardContent className="p-3 sm:p-4">
          <div className="space-y-1.5">
            {filteredInstitutions.length === 0 ? (
              <ListEmptyState
                icon={Building2}
                title="No se encontraron instituciones"
                description={
                  searchTerm || hasActiveFilters
                    ? "Intentá ajustar los filtros o el término de búsqueda."
                    : "Comienza creando tu primera institución."
                }
                onClearFilters={
                  hasActiveFilters || searchTerm ? clearAllFilters : undefined
                }
              />
            ) : (
              paginatedInstitutions.map((institution) => (
                <ListItem key={institution.id}>
                  <ListItemAvatar
                    icon={Building2}
                    showStatus
                    isActive={institution.isActive}
                  />
                  <ListItemInfo>
                    <ListItemTitleRow>
                      <ListItemTitle>{institution.name}</ListItemTitle>
                      <Badge
                        variant={
                          institution.isActive ? "confirmed" : "cancelled"
                        }
                        size="sm"
                        className="hidden gap-0.5 rounded px-1 py-0 text-[9px] leading-4 sm:inline-flex"
                      >
                        {institution.isActive ? "Activa" : "Inactiva"}
                      </Badge>
                    </ListItemTitleRow>
                    <ListItemDetails>
                      <ListItemDetail icon={MapPin}>
                        {institution.address}
                      </ListItemDetail>
                      <ListItemDetail icon={Users} className="hidden md:flex">
                        {institution.admins?.length || 0} admins
                      </ListItemDetail>
                      {institution.contactPhone && (
                        <ListItemDetail icon={Phone} className="hidden lg:flex">
                          {institution.contactPhone}
                        </ListItemDetail>
                      )}
                      <ListItemDetail
                        icon={Calendar}
                        className="hidden lg:flex"
                      >
                        {new Date(institution.createdAt).toLocaleDateString(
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

                  {/* Mobile status badge */}
                  <Badge
                    variant={institution.isActive ? "confirmed" : "cancelled"}
                    size="sm"
                    className="gap-0.5 rounded px-1 py-0 text-[9px] leading-4 sm:hidden"
                  >
                    {institution.isActive ? "Activa" : "Inactiva"}
                  </Badge>

                  <ListItemActions
                    actions={getInstitutionActions(institution)}
                  />
                </ListItem>
              ))
            )}
          </div>

          {/* Pagination */}
          {filteredInstitutions.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredInstitutions.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="instituciones"
              className="mt-3 border-t border-neutral-100 pt-2.5"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
