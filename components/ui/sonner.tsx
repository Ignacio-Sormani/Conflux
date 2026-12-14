"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      closeButton
      toastOptions={{
        duration: 4000,
        closeButtonAriaLabel: "Cerrar aviso",
        classNames: {
          closeButton: "!bg-brand-navy !text-neutral-300 !border-white/15 hover:!text-white",
          // Sonner's own stylesheet paints the toast, so the brand colors need priority.
          toast:
            "group toast !bg-brand-night !text-white !border-white/10 group-[.toaster]:shadow-xl group-[.toaster]:shadow-secondary-500/20",
          description: "group-[.toast]:text-neutral-300",
          actionButton:
            "group-[.toast]:bg-primary-500 group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-white/10 group-[.toast]:text-neutral-200",
          success: "[&_[data-icon]]:text-success-400",
          error: "[&_[data-icon]]:text-error-400",
          warning: "[&_[data-icon]]:text-warning-400",
          info: "[&_[data-icon]]:text-primary-400",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
