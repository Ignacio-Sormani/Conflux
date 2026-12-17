import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PublicFooter } from "@/components/public/public-footer";
import { PublicHeader, type PublicAccount, type PublicNavLinks } from "@/components/public/public-header";
import type { HelpArticleDetail } from "@/lib/data/help-articles";

interface HelpArticleViewProps {
  article: HelpArticleDetail;
  links: PublicNavLinks;
  account: PublicAccount | null;
}

export function HelpArticleView({ article, links, account }: HelpArticleViewProps) {
  // Plain text: a blank line starts a new paragraph.
  const paragraphs = article.content.split(/\n\s*\n/).filter((paragraph) => paragraph.trim());

  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="relative overflow-hidden bg-brand pb-24">
        <div className="brand-glow absolute -top-32 -right-20 size-[28rem]" />
        <PublicHeader links={links} account={account} />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <Link
            href={article.isPreview ? "/superadmin/help" : "/help"}
            className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-300 hover:text-white"
          >
            <ChevronLeft className="size-4" />
            Volver al Centro de ayuda
          </Link>
          <h1 className="mt-3 font-heading text-2xl font-bold text-white sm:text-4xl">{article.title}</h1>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-16 max-w-3xl space-y-4 px-4 pb-16 sm:px-6">
        {article.isPreview && (
          <p className="rounded-lg bg-primary-50 p-3 text-xs font-medium text-primary-900 ring-1 ring-primary-200">
            Vista previa: el artículo es un borrador y todavía no aparece en el centro de ayuda.
          </p>
        )}
        <article className="space-y-4 rounded-2xl bg-white p-5 leading-relaxed text-neutral-700 shadow-lg ring-1 ring-neutral-200 sm:p-8">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph.trim()}
            </p>
          ))}
        </article>
      </main>

      <PublicFooter links={links} />
    </div>
  );
}
