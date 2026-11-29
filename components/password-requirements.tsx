import { ShieldCheck } from "lucide-react";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/validations";
import { cn } from "@/lib/utils";

export function PasswordRequirements({
  password,
  iconClassName,
}: {
  password: string;
  iconClassName?: string;
}) {
  const requirements = [
    {
      label: `Entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres`,
      met: password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH,
    },
  ];

  return (
    <div className="rounded-xl border border-neutral-200 bg-gradient-to-br from-neutral-50 to-white p-4 shadow-sm">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-700">
        <ShieldCheck className={cn("size-4", iconClassName)} />
        Requisitos de seguridad
      </p>
      <ul className="space-y-1.5">
        {requirements.map(({ label, met }) => (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2 text-xs transition-colors",
              met ? "text-success-600 font-medium" : "text-neutral-500"
            )}
          >
            <div
              className={cn(
                "size-1.5 rounded-full transition-colors",
                met ? "bg-success-500" : "bg-neutral-300"
              )}
            />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
