import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpaceImageProps {
  className?: string;
  iconClassName?: string;
  caption?: string;
  children?: React.ReactNode;
}

export function SpaceImage({
  className,
  iconClassName,
  caption,
  children,
}: SpaceImageProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200",
        className
      )}
    >
      <Building2 className={cn("h-8 w-8 text-neutral-300", iconClassName)} />
      {caption && (
        <span className="absolute bottom-2.5 left-3 rounded-md bg-black/40 px-2 py-1 text-[11px] font-medium text-white">
          {caption}
        </span>
      )}
      {children}
    </div>
  );
}
