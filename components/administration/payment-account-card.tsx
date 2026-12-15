"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { CircleCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/work-screen/section-card";
import { linkPaymentAccount } from "@/lib/actions/administrations";

// Only the administrators of the administration link its account; the Super Admin sees whether it is linked.
export function PaymentAccountCard({ isLinked, canLink = true }: { isLinked: boolean; canLink?: boolean }) {
  const [isLinking, startLinking] = useTransition();

  function link() {
    startLinking(async () => {
      const result = await linkPaymentAccount();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <SectionCard icon={Wallet} title="Cuenta de cobro" className="self-start">
      {isLinked ? (
        <p className="flex items-center gap-2 rounded-lg bg-success-50 px-3 py-2.5 text-sm font-medium text-success-700 ring-1 ring-success-200">
          <CircleCheck className="size-4 shrink-0" />
          Cuenta vinculada
        </p>
      ) : !canLink ? (
        <p className="text-sm text-neutral-600">Sin vincular. La vinculan los administradores de la administración.</p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Sin vincular. La administración se activa al vincular la cuenta de cobro.
          </p>
          <Button
            type="button"
            variant="gradient"
            size="lg"
            className="w-full"
            disabled={isLinking}
            loading={isLinking}
            onClick={link}
          >
            Vincular cuenta de Mercado Pago
          </Button>
        </div>
      )}
    </SectionCard>
  );
}
