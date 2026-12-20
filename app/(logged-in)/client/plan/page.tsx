import { Construction } from "lucide-react";
import { StatusCard } from "@/components/status-page";

//! Plan page pending (plan management is optional)
export default function ClientPlanPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <StatusCard
        icon={Construction}
        title="Sección no disponible"
        description="Esta sección todavía no está implementada."
        className="w-full max-w-md ring-1 ring-neutral-200"
      />
    </div>
  );
}
