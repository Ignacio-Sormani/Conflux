"use client";

import React, { useState, useEffect, useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { updateAdministration } from "@/lib/actions/administrations";
import { useRouter } from "next/navigation";
import { IAdministration } from "@/models";
import { X, Plus, AlertCircle, CheckCircle2 } from "lucide-react";

interface EditAdministrationFormProps {
  administration: IAdministration;
}

const EditAdministrationForm = ({ administration }: EditAdministrationFormProps) => {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(updateAdministration, null);

  useEffect(() => {
    if (state?.success) {
      router.push("/superadmin/administrations");
    }
  }, [state?.success, router]);

  const [adminEmail, setAdminEmail] = useState("");
  const [admins, setAdmins] = useState<string[]>(
    administration.admins?.map((a) => a.email || "").filter(Boolean) || []
  );

  const handleAddAdmin = () => {
    if (adminEmail && !admins.includes(adminEmail)) {
      setAdmins([...admins, adminEmail]);
      setAdminEmail("");
    }
  };

  const handleRemoveAdmin = (email: string) => {
    setAdmins(admins.filter((e) => e !== email));
  };

  return (
    <form className="mx-auto w-full max-w-xl rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-8" action={formAction} noValidate>
      <input type="hidden" name="id" value={administration.id} />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center text-center">
          <h1 className="font-heading text-2xl font-bold text-neutral-900">Editar Administración</h1>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            name="name"
            type="text"
            defaultValue={state?.fields?.name ?? administration.name}
            maxLength={100}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="address">Dirección</Label>
          <Input
            id="address"
            name="address"
            type="text"
            defaultValue={state?.fields?.address ?? administration.address}
            maxLength={500}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="phone">Teléfono de contacto</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={state?.fields?.phone ?? administration.phone}
            placeholder="+5491123456789"
            maxLength={20}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="admins">Admins (emails)</Label>
          <div className="flex gap-2">
            <Input
              id="adminEmail"
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="admin@example.com"
              maxLength={254}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddAdmin();
                }
              }}
            />
            <Button type="button" onClick={handleAddAdmin} size="default">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Agregar</span>
            </Button>
          </div>
          {admins.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {admins.map((email) => (
                <Badge
                  key={email}
                  variant="outline"
                  className="gap-1.5 pr-1.5"
                >
                  <span className="text-xs">{email}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAdmin(email)}
                    className="rounded-full p-0.5 transition-colors hover:bg-error-100 hover:text-error-600"
                    aria-label={`Eliminar ${email}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
        {admins.map((email, index) => (
          <input
            key={index}
            type="hidden"
            name={`admins[${index}]`}
            value={email}
          />
        ))}
        {state?.message && (
          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${
              state.success
                ? "bg-success-50 text-success-700"
                : "bg-error-50 text-error-700"
            }`}
          >
            {state.success ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{state.message}</span>
          </div>
        )}
        <Button variant="default" type="submit" className="w-1/3 self-center" disabled={isPending}>
          Guardar cambios
        </Button>
      </div>
      <div className="text-center text-sm">
        <Button type="button" variant="link" onClick={() => router.back()}>
          Volver
        </Button>
      </div>
    </form>
  );
};

export default EditAdministrationForm;
