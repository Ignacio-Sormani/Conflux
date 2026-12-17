import Link from "next/link";
import { BookOpen, ChevronRight, Search, SearchX } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { PublicFooter } from "@/components/public/public-footer";
import { PublicHeader, type PublicAccount, type PublicNavLinks } from "@/components/public/public-header";
import { Button } from "@/components/ui/button";
import type { PublishedArticleCard } from "@/lib/data/help-articles";

interface HelpCenterViewProps {
  articles: PublishedArticleCard[];
  search: string;
  links: PublicNavLinks;
  account: PublicAccount | null;
}

// Public: anyone reads the published articles, with or without an account.
export function HelpCenterView({ articles, search, links, account }: HelpCenterViewProps) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="relative overflow-hidden bg-brand pb-24">
        <div className="brand-glow absolute -top-24 left-1/2 size-[32rem] -translate-x-1/2" />
        <PublicHeader links={links} account={account} />
        <div className="relative mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-8">
          <h1 className="font-heading text-2xl font-bold text-white sm:text-4xl">Centro de ayuda</h1>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 sm:px-6">
        <form action="/help" className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-lg ring-1 ring-neutral-200 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Buscar en el centro de ayuda</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary-500" />
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Buscar en el centro de ayuda..."
              className="h-12 w-full rounded-lg border border-neutral-200 bg-white pr-3 pl-10 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </label>
          <Button type="submit" variant="gradient" size="lg">
            Buscar
          </Button>
        </form>
      </div>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
        {articles.length > 0 ? (
          <>
            <p className="font-heading text-lg font-semibold text-neutral-900">
              {articles.length === 1 ? "1 artículo" : `${articles.length} artículos`}
            </p>
            <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <li key={article.id} className="flex">
                  <Link
                    href={`/help/${article.id}`}
                    className="group flex w-full flex-col gap-2 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                  >
                    <h2 className="font-heading text-base leading-snug font-semibold text-neutral-900 group-hover:text-primary-700">
                      {article.title}
                    </h2>
                    <p className="flex-1 text-sm leading-relaxed text-neutral-600">{article.excerpt}</p>
                    <ChevronRight className="size-4 self-end text-neutral-400 group-hover:text-primary-600" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : search ? (
          <ListEmptyState icon={SearchX} title="No encontramos artículos para tu búsqueda." />
        ) : (
          <ListEmptyState icon={BookOpen} title="No hay artículos publicados." />
        )}
      </main>

      <PublicFooter links={links} />
    </div>
  );
}
