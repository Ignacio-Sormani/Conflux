"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BackButton() {
  const router = useRouter();

  return (
    <Button
      onClick={() => router.back()}
      variant="default"
      aria-label="Volver atrás"
    >
      <ArrowLeft size={16} />
    </Button>
  );
}
