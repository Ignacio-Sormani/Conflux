import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoVariant = "primary" | "secondary";

interface LogoProps {
  variant?: LogoVariant;
  size?: number;
  className?: string;
  priority?: boolean;
}

const LOGO_PATHS: Record<LogoVariant, string> = {
  primary: "/logos/primary-logo.png",
  secondary: "/logos/secondary-logo.png",
};

const DEFAULT_DIMENSIONS: Record<LogoVariant, { width: number; height: number }> = {
  primary: { width: 100, height: 100 },
  secondary: { width: 100, height: 100 },
};

export function Logo({
  variant = "primary",
  size,
  className,
  priority = false,
}: LogoProps) {
  const logoPath = LOGO_PATHS[variant];
  const defaultDimensions = DEFAULT_DIMENSIONS[variant];

  // Calculate dimensions
  const aspectRatio = defaultDimensions.width / defaultDimensions.height;
  const finalWidth = size || defaultDimensions.width;
  const finalHeight = size ? size / aspectRatio : defaultDimensions.height;

  return (
    <Image
      src={logoPath}
      alt="Conflux"
      width={finalWidth}
      height={finalHeight}
      className={cn(className)}
      priority={priority}
    />
  );
}
