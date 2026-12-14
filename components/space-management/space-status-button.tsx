"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CircleCheck, CircleOff } from "lucide-react";
import { SpaceStatusDialog, type StatusTarget } from "@/components/space-management/space-status-dialog";
import { Button } from "@/components/ui/button";
import { activateSpace, deactivateSpace } from "@/lib/actions/spaces";

export function SpaceStatusButton({ space }: { space: StatusTarget }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function changeStatus() {
    startTransition(async () => {
      const result = space.isActive ? await deactivateSpace(space.id) : await activateSpace(space.id);
      setConfirming(false);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <>
      {space.isActive ? (
        <Button type="button" variant="ghost" className="text-error-600 hover:bg-error-50" onClick={() => setConfirming(true)}>
          <CircleOff className="size-4" />
          Desactivar
        </Button>
      ) : (
        <Button type="button" variant="success" onClick={() => setConfirming(true)}>
          <CircleCheck className="size-4" />
          Activar
        </Button>
      )}
      <SpaceStatusDialog
        space={confirming ? space : null}
        isPending={isPending}
        onConfirm={changeStatus}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}
