import { SearchX } from "lucide-react";
import { StatusPage } from "@/components/status-page";

export default function NotFound() {
  return (
    <StatusPage
      icon={SearchX}
      title="Página no encontrada"
      description="Lo que buscás no existe o no tenés acceso."
    />
  );
}
