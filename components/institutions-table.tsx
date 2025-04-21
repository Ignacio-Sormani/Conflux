"use client";

import React from "react";
import {
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/data-table";
import { IInstitution } from "@/models";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export default function InstitutionsTable({ data }: { data: IInstitution[] }) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );

  const columns: ColumnDef<IInstitution>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Nombre
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "address",
      header: "Direccion",
    },
    {
      accessorKey: "contactPhone",
      header: "Telefono",
    },
    {
      accessorKey: "admins",
      header: "Admins",
      cell: ({ row }) => {
        const admins = row.original.admins;
        return admins?.length ?? 0;
      },
    },
    {
      id: "actions",
      header: "Acciones",
      cell: ({ row }) => {
        const { isActive } = row.original;
        return (
          /* //! Show icons for actions */
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="font-bold">
                Acciones
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {/* //! Add actions onClick */}
              <DropdownMenuItem>Editar</DropdownMenuItem>
              <DropdownMenuItem>Editar Admins</DropdownMenuItem>
              <DropdownMenuItem>
                {isActive ? "Deshabilitar" : "Habilitar"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
  console.log("data 2", data);
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: { sorting, columnFilters },
  });

  return (
    <div>
      <Input
        placeholder="Filtrar por nombre..."
        value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
        onChange={(e) =>
          table.getColumn("name")?.setFilterValue(e.target.value)
        }
        className="max-w-sm mb-4"
      />
      <DataTable table={table} showAdd={true} />
    </div>
  );
}
