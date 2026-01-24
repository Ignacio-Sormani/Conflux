"use client";

import React from "react";
import { useFormState } from "react-dom";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { login } from "@/lib/actions";

const LoginForm = () => {
  const [state, formAction] = useFormState(login, null);
  //! Add redirection

  return (
    <form className="p-6 md:p-8" action={formAction}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center text-center">
          <h1 className="text-2xl font-bold">Iniciar Sesión</h1>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="nombre.apellido@example.com"
            maxLength={254}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            name="password"
            type="password"
            maxLength={128}
            required
          />
        </div>
        {state?.message && (
          <p
            className={`text-sm ${
              state.success ? "text-green-500" : "text-red-500"
            }`}
          >
            {state.message}
          </p>
        )}
        <Button variant="default" type="submit" className="w-full">
          Ingresar
        </Button>
        <div className="text-center text-sm">
          No tenés una cuenta?{" "}
          <Link
            href="/register"
            className={buttonVariants({ variant: "link" })}
          >
            Registrate
          </Link>
          <div className="flex justify-center">
            <Link
              href="/recover"
              className={`${buttonVariants({
                variant: "link",
              })} align-center text-sm underline-offset-2 hover:underline" `}
            >
              Olvidaste tu contraseña?
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
};

export default LoginForm;
