"use client";

import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { fieldProps, FormField } from "@/components/space-management/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { DialogIcon } from "@/components/work-screen/dialog-icon";
import { registerResolution } from "@/lib/actions/support";
import { DESCRIPTION_MAX_LENGTH, formErrors, resolutionSchema } from "@/lib/validations";

interface ResolutionDialogProps {
  queryId: string;
  open: boolean;
  onClose: () => void;
}

// Recording the resolution closes the query; the action goes back to the list.
export function ResolutionDialog({ queryId, open, onClose }: ResolutionDialogProps) {
  const [state, formAction, isPending] = useActionState(registerResolution, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(resolutionSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isPending && onClose()}>
      <DialogContent>
        <form action={formAction} onSubmit={validateFields} noValidate className="space-y-5">
          <input type="hidden" name="queryId" value={queryId} />
          <DialogHeader>
            <DialogIcon icon={CheckCircle2} tone="success" />
            <DialogTitle>Registrar resolución</DialogTitle>
            <DialogDescription>La consulta se cerrará y se avisará al cliente.</DialogDescription>
          </DialogHeader>
          <FormField id="resolution" label="Resolución" required error={errors.resolution}>
            <Textarea
              {...fieldProps("resolution", errors, state?.fields?.resolution ?? "")}
              maxLength={DESCRIPTION_MAX_LENGTH}
              rows={4}
            />
          </FormField>
          {!state?.errors && <FormMessage state={state} />}
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" disabled={isPending} onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="success" disabled={isPending} loading={isPending}>
              Registrar resolución
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
