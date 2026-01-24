"use client";

import React, { useState, useEffect } from "react";
import { useFormState } from "react-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updateInstitution } from "@/lib/actions/institutions";
import { useRouter } from "next/navigation";
import { IInstitution } from "@/models";

interface EditInstitutionFormProps {
  institution: IInstitution;
}

const EditInstitutionForm = ({ institution }: EditInstitutionFormProps) => {
  const router = useRouter();

  const [state, formAction] = useFormState(updateInstitution, null);

  useEffect(() => {
    if (state?.success) {
      router.push("/superadmin/institutions");
    }
  }, [state?.success, router]);

  const [adminEmail, setAdminEmail] = useState("");
  const [admins, setAdmins] = useState<string[]>(
    institution.admins?.map((a) => a.email || "").filter(Boolean) || []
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
    <form className="p-6 md:p-8" action={formAction}>
      <input type="hidden" name="id" value={institution.id} />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center text-center">
          <h1 className="text-2xl font-bold">Editar Institución</h1>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="name">Nombre</Label>
          <Input
            id="name"
            name="name"
            type="text"
            defaultValue={institution.name}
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
            defaultValue={institution.address}
            maxLength={500}
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="contactPhone">Teléfono de contacto</Label>
          <Input
            id="contactPhone"
            name="contactPhone"
            type="tel"
            defaultValue={institution.contactPhone}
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
            />
            <Button type="button" onClick={handleAddAdmin}>
              Agregar
            </Button>
          </div>
          {admins.length > 0 && (
            <ul className="text-sm mt-2">
              {admins.map((email) => (
                <li key={email} className="flex justify-between items-center">
                  {email}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveAdmin(email)}
                  >
                    X
                  </Button>
                </li>
              ))}
            </ul>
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
          <p
            className={`text-sm ${
              state.success ? "text-green-500" : "text-red-500"
            }`}
          >
            {state.message}
          </p>
        )}
        <Button variant="default" type="submit" className="w-1/3 self-center">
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

export default EditInstitutionForm;
