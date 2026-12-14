"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";

export function PasswordInput(props: Omit<InputProps, "type">) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      inputSize="lg"
      className="shadow-sm"
      {...props}
      type={visible ? "text" : "password"}
      leftIcon={<KeyRound />}
      rightIcon={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="-m-2 p-2 text-neutral-500 transition-colors hover:text-neutral-700 focus:outline-none"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}
