import type { LucideIcon } from "lucide-react";

interface AuthHeaderProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

export function AuthHeader({ icon: Icon, title, children }: AuthHeaderProps) {
  return (
    <div className="space-y-3 text-center">
      <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/30">
        <Icon className="size-8 text-white" />
      </div>
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">{title}</h1>
      <p className="text-sm leading-relaxed text-neutral-600">{children}</p>
    </div>
  );
}
