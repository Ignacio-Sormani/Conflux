"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthSuccess } from "@/components/auth/auth-success";
import { CodeInput, emptyCode } from "@/components/auth/code-input";
import { FieldError } from "@/components/auth/field-error";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordRequirements } from "@/components/password-requirements";
import { activateAccount } from "@/lib/actions";
import { activateAccountSchema, formErrors, newPasswordSchema, PASSWORD_MAX_LENGTH } from "@/lib/validations";

interface ActivateAccountFormProps {
  email?: string;
  justCreated: boolean;
  loginHref: string;
}

const ActivateAccountForm = ({ email, justCreated, loginHref }: ActivateAccountFormProps) => {
  const [state, formAction, isPending] = useActionState(activateAccount, null);
  const [code, setCode] = useState(emptyCode);
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const needsPassword = state?.needsPassword ?? false;
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const schema = needsPassword ? activateAccountSchema.and(newPasswordSchema) : activateAccountSchema;
    const found = formErrors(schema, event.currentTarget);
    setErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  if (state?.success) {
    return (
      <AuthShell>
        <AuthSuccess
          loginHref={loginHref}
          subtitle="Tu cuenta fue activada"
          text="Ya podés iniciar sesión con tu email y tu contraseña."
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-6">
        {needsPassword ? (
          <AuthHeader icon={KeyRound} title="Definí tu Contraseña">
            Es la contraseña con la que vas a ingresar a Conflux
          </AuthHeader>
        ) : (
          <AuthHeader icon={ShieldCheck} title="Activar Cuenta">
            Ingresá tu email y el código de 6 dígitos que te enviamos
          </AuthHeader>
        )}

        {justCreated && !state && (
          <div className="flex items-center gap-2 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700">
            <CheckCircle2 className="size-3.5 shrink-0" />
            <span>Tu cuenta fue creada. Activala para poder ingresar.</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-neutral-700">
              Dirección de email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="nombre.apellido@example.com"
              defaultValue={state?.fields?.email ?? email}
              readOnly={needsPassword}
              leftIcon={<Mail />}
              inputSize="lg"
              className="shadow-sm"
            />
            <FieldError message={errors.email} />
          </div>

          <div className="space-y-2">
            <Label className="block text-center text-sm font-semibold text-neutral-700">
              Código de verificación
            </Label>
            <CodeInput value={code} onChange={setCode} disabled={needsPassword || isPending} />
            <input type="hidden" name="code" value={code.join("")} />
            <FieldError message={errors.code} center />
          </div>

          {needsPassword && (
            <>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold text-neutral-700">
                  Contraseña
                </Label>
                <PasswordInput
                  id="password"
                  name="password"
                  placeholder="Creá una contraseña segura"
                  maxLength={PASSWORD_MAX_LENGTH}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <FieldError message={errors.password} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="passwordrepeat" className="text-sm font-semibold text-neutral-700">
                  Confirmar contraseña
                </Label>
                <PasswordInput
                  id="passwordrepeat"
                  name="passwordrepeat"
                  placeholder="Repetí tu contraseña"
                  maxLength={PASSWORD_MAX_LENGTH}
                  value={passwordRepeat}
                  onChange={(e) => setPasswordRepeat(e.target.value)}
                />
                <FieldError message={errors.passwordrepeat} />
                {passwordRepeat && password === passwordRepeat && (
                  <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
                    <CheckCircle2 className="size-3.5 shrink-0" />
                    <span>Las contraseñas coinciden</span>
                  </div>
                )}
              </div>

              <PasswordRequirements password={password} iconClassName="text-primary-600" />
            </>
          )}

          <FieldError message={state?.message} />
        </div>

        <div className="space-y-3 pt-2">
          <Button
            type="submit"
            variant="gradient"
            size="lg"
            className="w-full"
            disabled={isPending || code.some((digit) => !digit)}
            loading={isPending}
          >
            {needsPassword ? "Guardar contraseña y activar" : "Activar cuenta"}
          </Button>
          <Button asChild variant="ghost" size="lg" className="w-full group">
            <Link href={loginHref}>
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
              Volver al inicio de sesión
            </Link>
          </Button>
          <div className="text-center">
            <Link href="/" className="text-sm text-neutral-500 hover:text-primary-600 transition-colors">
              Volver a la página principal
            </Link>
          </div>
        </div>
      </form>
    </AuthShell>
  );
};

export default ActivateAccountForm;
