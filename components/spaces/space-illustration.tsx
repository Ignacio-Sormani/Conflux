import type { JSX } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ILLUSTRATION_URL_PREFIX,
  type ImageAsset,
  type SpaceScene,
} from "@/lib/mocks/types";

// Stroke colors come from CSS variables set by the tone, so the same scene
// can be drawn on light or dark backgrounds.
const BASE = "fill-none stroke-[hsl(var(--ill-base))]";
const ACCENT = "fill-none stroke-[hsl(var(--ill-accent))]";

export type IllustrationTone = "cyan" | "violet" | "night";

const TONES: Record<IllustrationTone, { surface: string; blobA: string; blobB: string }> = {
  cyan: {
    surface:
      "bg-gradient-to-br from-primary-100 via-primary-50 to-secondary-50 [--ill-base:var(--primary-600)] [--ill-accent:var(--secondary-500)]",
    blobA: "bg-primary-200/70",
    blobB: "bg-secondary-100/80",
  },
  violet: {
    surface:
      "bg-gradient-to-br from-secondary-100 via-secondary-50 to-primary-50 [--ill-base:var(--secondary-600)] [--ill-accent:var(--primary-500)]",
    blobA: "bg-secondary-200/70",
    blobB: "bg-primary-100/80",
  },
  night: {
    surface:
      "bg-gradient-to-br from-brand-navy to-brand-night [--ill-base:var(--primary-300)] [--ill-accent:var(--secondary-300)]",
    blobA: "bg-secondary-500/30",
    blobB: "bg-primary-500/20",
  },
};

const TONE_SEQUENCE: IllustrationTone[] = ["cyan", "night", "violet"];

export function toneForOrder(order: number): IllustrationTone {
  return TONE_SEQUENCE[order % TONE_SEQUENCE.length];
}

function Hall() {
  return (
    <>
      <path className={BASE} d="M0 168 H320" />
      {[34, 134, 234].map((x) => (
        <g key={x}>
          <path className={BASE} d={`M${x} 160 V96 a26 26 0 0 1 52 0 V160`} />
          <path className={BASE} d={`M${x + 26} 70 V160 M${x} 120 H${x + 52}`} />
        </g>
      ))}
      <path className={ACCENT} d="M160 0 V30 M124 44 Q160 66 196 44" />
      {[124, 142, 160, 178, 196].map((x, i) => (
        <path key={x} className={ACCENT} d={`M${x} ${i === 2 ? 52 : 44} v-8`} />
      ))}
      {[70, 160, 250].map((x) => (
        <g key={x}>
          <ellipse className={BASE} cx={x} cy={196} rx={32} ry={8} />
          <path className={BASE} d={`M${x} 204 V226`} />
          <path className={ACCENT} d={`M${x - 46} 186 v28 M${x + 46} 186 v28`} />
        </g>
      ))}
    </>
  );
}

function Garden() {
  return (
    <>
      <path className={BASE} d="M0 196 Q160 178 320 196" />
      <circle className={BASE} cx={56} cy={112} r={34} />
      <path className={BASE} d="M56 146 V194" />
      <circle className={BASE} cx={268} cy={102} r={40} />
      <path className={BASE} d="M268 142 V196" />
      <path className={BASE} d="M106 120 L160 90 L214 120 Z M116 120 V188 M204 120 V188" />
      <path className={BASE} d="M132 168 H188 M140 168 V188 M180 168 V188" />
      <path className={ACCENT} d="M10 54 Q85 92 160 62 Q235 92 310 54" />
      {[40, 80, 120, 200, 240, 280].map((x) => (
        <circle key={x} className={ACCENT} cx={x} cy={x < 160 ? 68 + (x % 40) / 4 : 70} r={3} />
      ))}
    </>
  );
}

function Quincho() {
  return (
    <>
      <path className={BASE} d="M0 192 H320" />
      <path className={BASE} d="M36 104 L160 52 L284 104 M48 104 H272 M60 104 V192 M260 104 V192" />
      <path className={BASE} d="M186 146 h64 v46 h-64 Z M186 162 h64 M204 104 v42 M232 104 v42" />
      <path className={ACCENT} d="M218 96 q-8 -10 0 -20 q8 -10 0 -20" />
      <path className={ACCENT} d="M198 140 h40" />
      <path className={BASE} d="M78 162 H160 M88 162 V192 M150 162 V192 M82 178 H156" />
    </>
  );
}

function Terrace() {
  return (
    <>
      <circle className={ACCENT} cx={252} cy={56} r={22} />
      <path className={BASE} d="M0 118 H320 M108 118 V46" />
      <path className={BASE} d="M108 46 L36 118 M108 46 L66 118 M108 46 L150 118 M108 46 L180 118" />
      <path className={ACCENT} d="M0 146 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" />
      <path className={BASE} d="M0 162 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" />
      <path className={BASE} d="M0 184 H320 M0 220 H320" />
      {[20, 60, 100, 140, 180, 220, 260, 300].map((x) => (
        <path key={x} className={BASE} d={`M${x} 184 V220`} />
      ))}
    </>
  );
}

function Auditorium() {
  return (
    <>
      <rect className={BASE} x={88} y={30} width={144} height={74} rx={4} />
      <path className={ACCENT} d="M104 90 L134 66 L160 78 L200 50 L216 58" />
      <path className={BASE} d="M58 126 H262 L284 146 H36 Z" />
      <path className={BASE} d="M24 176 Q160 160 296 176" />
      <path className={BASE} d="M12 198 Q160 182 308 198" />
      <path className={BASE} d="M0 222 Q160 206 320 222" />
      {[60, 110, 160, 210, 260].map((x) => (
        <circle key={x} className={ACCENT} cx={x} cy={162 + Math.abs(160 - x) / 14} r={5} />
      ))}
    </>
  );
}

function Meeting() {
  return (
    <>
      <rect className={BASE} x={24} y={28} width={128} height={92} rx={4} />
      <path className={ACCENT} d="M36 120 V82 H58 V120 M68 120 V60 H94 V120 M104 120 V92 H134 V120" />
      <rect className={BASE} x={184} y={38} width={110} height={64} rx={4} />
      <path className={ACCENT} d="M200 86 H232 M200 72 H270 M200 58 H252" />
      {[74, 116, 158, 200, 242].map((x) => (
        <path key={x} className={BASE} d={`M${x} 168 V150 a12 12 0 0 1 24 0 V168`} />
      ))}
      <path className={BASE} d="M56 168 L264 168 L296 200 L24 200 Z" />
    </>
  );
}

function Pool() {
  return (
    <>
      <path className={BASE} d="M0 214 H320" />
      <circle className={BASE} cx={58} cy={84} r={30} />
      <path className={BASE} d="M58 114 V160" />
      <rect className={BASE} x={36} y={160} width={200} height={44} rx={8} />
      <path className={ACCENT} d="M52 182 q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" />
      <path className={BASE} d="M276 214 V84" />
      <path className={ACCENT} d="M232 96 Q276 50 320 96 Z" />
      <path className={BASE} d="M246 214 L262 190 H300 M262 190 L254 214" />
    </>
  );
}

const SCENES: Record<SpaceScene, () => JSX.Element> = {
  hall: Hall,
  garden: Garden,
  quincho: Quincho,
  terrace: Terrace,
  auditorium: Auditorium,
  meeting: Meeting,
  pool: Pool,
};

export type IllustrationFit = "cover" | "contain";

interface SpaceIllustrationProps {
  scene: SpaceScene;
  tone?: IllustrationTone;
  fit?: IllustrationFit;
  className?: string;
}

export function SpaceIllustration({
  scene,
  tone = "cyan",
  fit = "cover",
  className,
}: SpaceIllustrationProps) {
  const Scene = SCENES[scene];
  const toneClasses = TONES[tone];
  return (
    <div className={cn("relative overflow-hidden", toneClasses.surface, className)}>
      <div className={cn("absolute -right-10 -top-10 size-1/2 rounded-full blur-2xl", toneClasses.blobB)} />
      <div className={cn("absolute -bottom-12 -left-8 size-1/2 rounded-full blur-2xl", toneClasses.blobA)} />
      <svg
        viewBox="0 0 320 240"
        preserveAspectRatio={fit === "contain" ? "xMidYMid meet" : "xMidYMid slice"}
        className="relative size-full"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <Scene />
      </svg>
    </div>
  );
}

interface SpaceImageViewProps {
  image: ImageAsset | undefined;
  alt: string;
  fit?: IllustrationFit;
  className?: string;
}

export function SpaceImageView({ image, alt, fit = "cover", className }: SpaceImageViewProps) {
  if (!image) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 bg-neutral-100 text-neutral-400",
          className
        )}
      >
        <ImageOff className="size-8" />
        <span className="text-xs font-medium">Sin fotos</span>
      </div>
    );
  }

  if (image.url.startsWith(ILLUSTRATION_URL_PREFIX)) {
    const scene = image.url.slice(ILLUSTRATION_URL_PREFIX.length) as SpaceScene;
    return (
      <div role="img" aria-label={alt} className={className}>
        <SpaceIllustration
          scene={scene}
          tone={toneForOrder(image.order)}
          fit={fit}
          className="size-full"
        />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- real uploads come from arbitrary hosts
    <img
      src={image.url}
      alt={alt}
      className={cn(fit === "contain" ? "object-contain" : "object-cover", className)}
    />
  );
}
