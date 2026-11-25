import { cn } from "@/lib/utils";

interface UserInitialsProps {
  firstname: string;
  lastname: string;
  className?: string;
}

export function UserInitials({ firstname, lastname, className }: UserInitialsProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-xs font-bold uppercase text-white",
        className
      )}
    >
      {firstname[0]}
      {lastname[0]}
    </span>
  );
}
