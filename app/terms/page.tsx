import { Construction } from "lucide-react";
import { StatusPage } from "@/components/status-page";

//! Legal page pending
export default function UnavailablePage() {
  return (
    <StatusPage
      icon={Construction}
      title="Sección no disponible"
      description="Esta sección todavía no está implementada."
    />
  );
}
