"use client";

import * as React from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

//! Submitting is simulated until its Server Action exists

interface OwnerRequestDialogProps {
  children: React.ReactNode;
  triggerClassName?: string;
}

const FIELDS = [
  { name: "name", label: "Nombre y apellido", type: "text", autoComplete: "name", required: true },
  { name: "space", label: "Nombre del espacio", type: "text", autoComplete: "organization", required: true },
  { name: "city", label: "Localidad", type: "text", autoComplete: "address-level2", required: true },
  { name: "email", label: "Correo electrónico", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Teléfono (opcional)", type: "tel", autoComplete: "tel", required: false },
] as const;

export function OwnerRequestDialog({ children, triggerClassName }: OwnerRequestDialogProps) {
  const [sent, setSent] = React.useState(false);
  const fieldId = React.useId();

  return (
    <Dialog onOpenChange={(open) => !open && setSent(false)}>
      <DialogTrigger className={triggerClassName}>{children}</DialogTrigger>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        {sent ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="size-12 text-primary-500" />
            <DialogTitle className="mt-4 font-heading text-xl">Recibimos tu solicitud</DialogTitle>
            <DialogDescription className="mt-2 max-w-sm">
              Te escribimos por correo para conocer tu espacio y coordinar el alta. Te
              acompañamos a cargarlo, y publicarlo es gratis.
            </DialogDescription>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
            className="space-y-5"
          >
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">Publicá tu espacio gratis</DialogTitle>
              <DialogDescription>
                Dejanos tus datos y te contactamos por correo. No hace falta crear una cuenta:
                nuestro equipo da de alta tu espacio con vos.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <div
                  key={field.name}
                  className={cn("space-y-1.5", field.name === "name" && "sm:col-span-2")}
                >
                  <Label htmlFor={`${fieldId}-${field.name}`}>{field.label}</Label>
                  <Input
                    id={`${fieldId}-${field.name}`}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    required={field.required}
                  />
                </div>
              ))}
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={`${fieldId}-message`}>Contanos sobre tu espacio (opcional)</Label>
                <Textarea
                  id={`${fieldId}-message`}
                  name="message"
                  rows={3}
                  placeholder="Tipo de espacio, capacidad, qué eventos recibís…"
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="submit" variant="gradient" className="w-full sm:w-auto">
                <Mail className="size-4" />
                Enviar solicitud
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
