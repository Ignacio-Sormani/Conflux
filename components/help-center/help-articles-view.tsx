"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { BookOpen, Eye, FilePen, FileText, Globe, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { DeleteDialog } from "@/components/space-management/delete-dialog";
import { PublishArticleDialog } from "@/components/help-center/publish-article-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { BADGE } from "@/components/work-screen/badge-styles";
import { ListFooter } from "@/components/work-screen/list-footer";
import { StatCard } from "@/components/work-screen/stat-card";
import { deleteHelpArticle, publishHelpArticle } from "@/lib/actions/help-articles";
import type { HelpArticleFilters, HelpArticleListItem, HelpArticles } from "@/lib/data/help-articles";
import { formatShortDate } from "@/lib/date-format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const ALL = "all";
const SEARCH_DELAY_MS = 300;

interface HelpArticlesViewProps extends HelpArticles {
  filters: HelpArticleFilters;
}

function ArticleStatusBadge({ isPublished }: { isPublished: boolean }) {
  return (
    <span
      className={cn(
        BADGE,
        isPublished
          ? "bg-success-50 text-success-700 ring-1 ring-success-200"
          : "bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200"
      )}
    >
      <span className={cn("size-1.5 rounded-full", isPublished ? "bg-success-500" : "bg-neutral-400")} />
      {isPublished ? "Publicado" : "Borrador"}
    </span>
  );
}

function ArticleIcon({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600", className)}>
      <FileText className="size-5" />
    </span>
  );
}

function RowActions({
  article,
  pending,
  onEdit,
  onPublish,
  onView,
  onDelete,
  align = "end",
}: {
  article: HelpArticleListItem;
  pending: boolean;
  onEdit: () => void;
  onPublish: () => void;
  onView: () => void;
  onDelete: () => void;
  align?: "center" | "end";
}) {
  return (
    <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
      <ActionButton label="Editar" ariaLabel={`Editar ${article.title}`} icon={Pencil} tone="primary" onClick={onEdit} />
      {!article.isPublished && (
        <ActionButton
          label="Publicar"
          ariaLabel={`Publicar ${article.title}`}
          icon={Globe}
          tone="success"
          pending={pending}
          onClick={onPublish}
        />
      )}
      <ActionButton label="Ver detalle" ariaLabel={`Ver el detalle de ${article.title}`} icon={Eye} tone="primary" onClick={onView} />
      <ActionButton label="Eliminar" ariaLabel={`Eliminar ${article.title}`} icon={Trash2} tone="error" onClick={onDelete} />
    </span>
  );
}

// The Super Admin writes the help center articles: a new one is a draft until it is published.
export function HelpArticlesView({ articles, counts, filters }: HelpArticlesViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isFiltering, startFiltering] = useTransition();
  const [isChanging, startChanging] = useTransition();
  const [search, setSearch] = useState(filters.title ?? "");
  const [page, setPage] = useState(0);
  const [articleToPublish, setArticleToPublish] = useState<HelpArticleListItem | null>(null);
  const [articleToDelete, setArticleToDelete] = useState<HelpArticleListItem | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  // The filters live in the address, so the server applies them.
  function applyFilters(next: HelpArticleFilters) {
    const merged = { ...filters, ...next };
    const searchParams = new URLSearchParams();
    if (merged.isPublished !== undefined) searchParams.set("isPublished", String(merged.isPublished));
    if (merged.title) searchParams.set("title", merged.title);
    setPage(0);
    startFiltering(() => router.replace(searchParams.size ? `${pathname}?${searchParams}` : pathname, { scroll: false }));
  }

  // The title filter waits until the user stops typing.
  useEffect(() => {
    if (search.trim() === (filters.title ?? "")) return;
    const timer = setTimeout(() => applyFilters({ title: search.trim() || undefined }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the typed text restarts the wait
  }, [search]);

  const pageCount = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = articles.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  function runAction(article: HelpArticleListItem, action: (articleId: string) => Promise<{ success: boolean; message?: string }>) {
    setPendingId(article.id);
    startChanging(async () => {
      const result = await action(article.id);
      setArticleToPublish(null);
      setArticleToDelete(null);
      setPendingId(null);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  const handlers = (article: HelpArticleListItem) => ({
    pending: pendingId === article.id,
    onEdit: () => router.push(`/superadmin/help/${article.id}/edit`),
    onPublish: () => setArticleToPublish(article),
    onView: () => router.push(`/help/${article.id}`),
    onDelete: () => setArticleToDelete(article),
  });

  const hasFilters = filters.isPublished !== undefined || filters.title !== undefined;

  const header = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Centro de Ayuda</h1>
      <Button asChild variant="gradient" className="w-full sm:w-auto">
        <Link href="/superadmin/help/new">
          <Plus className="size-4" />
          Nuevo artículo
        </Link>
      </Button>
    </div>
  );

  if (articles.length === 0 && !hasFilters) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <ListEmptyState
          icon={BookOpen}
          title="No hay artículos registrados."
          action={{ label: "Nuevo artículo", icon: Plus, href: "/superadmin/help/new" }}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]">
      {header}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          icon={BookOpen}
          iconClass="bg-gradient-to-br from-primary-500 to-secondary-500 text-white"
          label="Artículos"
          value={counts.total}
        />
        <StatCard
          icon={Globe}
          iconClass="bg-success-100 text-success-600"
          label="Publicados"
          value={counts.published}
          caption={`de ${counts.total}`}
        />
        <StatCard icon={FilePen} iconClass="bg-neutral-100 text-neutral-500" label="Borradores" value={counts.drafts} />
      </div>

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-[1fr_minmax(0,12rem)]">
          <label className="relative">
            <span className="sr-only">Buscar por título</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar por título..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
            />
          </label>
          <Select
            value={filters.isPublished === undefined ? ALL : String(filters.isPublished)}
            onValueChange={(value) => applyFilters({ isPublished: value === ALL ? undefined : value === "true" })}
          >
            <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">Todos los estados</SelectItem>
              <SelectItem value="true" className="min-h-10">Publicados</SelectItem>
              <SelectItem value="false" className="min-h-10">Borradores</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className={cn("flex-1 transition-opacity", isFiltering && "opacity-60")}>
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                <th>Título</th>
                <th className="w-32">Estado</th>
                <th className="w-32">Modificado</th>
                <th className="w-44">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((article) => (
                <tr
                  key={article.id}
                  className="text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left"
                >
                  <td>
                    <div className="flex min-w-0 items-center gap-3">
                      <ArticleIcon />
                      <p className="truncate font-medium text-neutral-900">{article.title}</p>
                    </div>
                  </td>
                  <td>
                    <ArticleStatusBadge isPublished={article.isPublished} />
                  </td>
                  <td className="text-neutral-700 tabular-nums">{formatShortDate(article.updatedAt)}</td>
                  <td>
                    <RowActions article={article} {...handlers(article)} align="center" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {visible.map((article) => (
              <li key={article.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                <ArticleIcon className="mt-0.5" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-semibold text-neutral-900">{article.title}</p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-neutral-500">
                    <ArticleStatusBadge isPublished={article.isPublished} />
                    <span>{formatShortDate(article.updatedAt)}</span>
                  </div>
                </div>
                <RowActions article={article} {...handlers(article)} />
              </li>
            ))}
          </ul>
        </div>

        <ListFooter
          shown={visible.length}
          total={articles.length}
          noun="artículos"
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </section>

      <PublishArticleDialog
        title={articleToPublish?.title ?? null}
        isPending={isChanging}
        onConfirm={() => articleToPublish && runAction(articleToPublish, publishHelpArticle)}
        onClose={() => setArticleToPublish(null)}
      />
      <DeleteDialog
        entity="artículo"
        name={articleToDelete?.title ?? null}
        isPending={isChanging}
        onConfirm={() => articleToDelete && runAction(articleToDelete, deleteHelpArticle)}
        onClose={() => setArticleToDelete(null)}
      />
    </div>
  );
}
