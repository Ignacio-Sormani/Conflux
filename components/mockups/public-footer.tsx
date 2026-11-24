import Link from "next/link";
import { Logo } from "@/components/logo";
import type { PublicNavLinks } from "@/components/mockups/public-header";
import { COMPANY_NAME } from "@/lib/constants";

interface PublicFooterProps {
  links: PublicNavLinks;
}

export function PublicFooter({ links }: PublicFooterProps) {
  const linkGroups = [
    {
      title: "Organizá",
      links: [
        { label: "Checklist para casamientos", href: "#" },
        { label: "Checklist para cumpleaños", href: "#" },
        { label: "Checklist para eventos de empresa", href: "#" },
      ],
    },
    {
      title: "Conflux",
      links: [
        { label: "Planes", href: links.plans },
        { label: "Publicá tu espacio gratis", href: links.owners },
        { label: "Centro de ayuda", href: "#" },
      ],
    },
    {
      title: "Legales",
      links: [
        { label: "Términos y condiciones", href: "#" },
        { label: "Política de reservas y cancelación", href: "#" },
        { label: "Privacidad", href: "#" },
      ],
    },
  ];

  return (
    <footer className="bg-brand-night text-neutral-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo variant="primary" size={32} />
            <span className="font-heading text-base font-bold tracking-[0.12em] text-white">
              {COMPANY_NAME.toUpperCase()}
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm">Eventos conectados. Experiencias integradas.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="#"
              className="inline-flex min-h-10 items-center rounded-lg border border-white/20 px-3 text-sm font-semibold text-white transition-colors hover:border-white/40"
            >
              Botón de arrepentimiento
            </Link>
            <Link
              href="#"
              className="inline-flex min-h-10 items-center rounded-lg border border-white/20 px-3 text-sm font-semibold text-white transition-colors hover:border-white/40"
            >
              Botón de baja de servicio
            </Link>
          </div>
        </div>
        {linkGroups.map((group) => (
          <div key={group.title}>
            <h3 className="font-heading text-sm font-semibold text-white">{group.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-neutral-500 sm:px-6">
          Precios finales en pesos, con impuestos incluidos. Los valores en dólares son de referencia.
        </p>
        <p className="mx-auto max-w-6xl px-4 pb-5 text-xs text-neutral-500 sm:px-6">
          Atención al cliente: centro de ayuda y asistente todos los días; atención de una persona de
          lunes a viernes de 9 a 17 h.
        </p>
        <p className="mx-auto max-w-6xl px-4 pb-5 text-xs text-neutral-500 sm:px-6">
          Conflux S.A.S. · CUIT 30-00000000-0 · Rosario, Santa Fe
        </p>
      </div>
    </footer>
  );
}
