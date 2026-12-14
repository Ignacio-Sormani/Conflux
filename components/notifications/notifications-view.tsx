"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Bell,
  BellOff,
  CalendarCheck,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  LifeBuoy,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { useUnreadCount } from "@/components/notifications/unread-count-provider";
import { Button } from "@/components/ui/button";
import { markAllNotificationsAsRead, markNotificationAsRead } from "@/lib/actions/notifications";
import type { NotificationItem } from "@/lib/data/notifications";
import { formatShortDate, formatTime } from "@/lib/date-format";
import { NotificationType } from "@/lib/enums";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

type Tab = "all" | "unread";

const TYPE_STYLES: Record<NotificationType, { icon: LucideIcon; label: string; tile: string }> = {
  [NotificationType.BOOKING]: { icon: CalendarCheck, label: "Reserva", tile: "bg-primary-100 text-primary-600" },
  [NotificationType.SUPPORT_QUERY]: {
    icon: LifeBuoy,
    label: "Consulta de soporte",
    tile: "bg-secondary-100 text-secondary-600",
  },
  [NotificationType.GUEST]: { icon: UserCheck, label: "Invitado", tile: "bg-success-100 text-success-600" },
};

function formatDateTime(iso: string) {
  return `${formatShortDate(iso)}, ${formatTime(iso)}`;
}

// "all" marks every notification; an id marks only that one.
type ReadChange = "all" | string;

function NotificationRow({
  notification,
  onRead,
}: {
  notification: NotificationItem;
  onRead: (notification: NotificationItem) => void;
}) {
  const { icon: Icon, label, tile } = TYPE_STYLES[notification.type];
  const unread = !notification.read;
  const date = formatDateTime(notification.createdAt);

  const content = (
    <>
      <span className="flex h-11 w-2 shrink-0 items-center">
        {unread && <span className="size-2 rounded-full bg-primary-500 shadow-[0_0_6px] shadow-primary-400" />}
      </span>
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tile)}>
        <Icon className="size-5" aria-hidden="true" />
        <span className="sr-only">{label}</span>
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-baseline justify-between gap-3">
          <span className={cn("text-sm", unread ? "font-semibold text-neutral-900" : "font-medium text-neutral-700")}>
            {notification.title}
          </span>
          <time
            dateTime={notification.createdAt}
            className="hidden shrink-0 text-xs whitespace-nowrap text-neutral-500 tabular-nums sm:block"
          >
            {date}
          </time>
        </span>
        <span className={cn("block text-sm", unread ? "text-neutral-700" : "text-neutral-500")}>
          {notification.message}
        </span>
        <time dateTime={notification.createdAt} className="block text-xs text-neutral-500 tabular-nums sm:hidden">
          {date}
        </time>
      </span>
    </>
  );

  const rowClass = "flex w-full items-start gap-3 py-4 pr-4 pl-2 text-left sm:pl-3";

  if (!unread) {
    return <div className={rowClass}>{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={() => onRead(notification)}
      className={cn(
        rowClass,
        "bg-primary-50/50 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset"
      )}
    >
      <span className="sr-only">Sin leer. Marcar como leída: </span>
      {content}
    </button>
  );
}

export function NotificationsView({ notifications: savedNotifications }: { notifications: NotificationItem[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const [page, setPage] = useState(0);
  const [isMarkingAll, startMarkingAll] = useTransition();
  const [, startTransition] = useTransition();
  const { refresh } = useUnreadCount();

  const [notifications, showAsRead] = useOptimistic<NotificationItem[], ReadChange>(
    savedNotifications,
    (current, change) =>
      current.map((notification) =>
        change === "all" || notification.id === change ? { ...notification, read: true } : notification
      )
  );

  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const filtered = tab === "unread" ? notifications.filter((notification) => !notification.read) : notifications;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  function markAsRead(notification: NotificationItem) {
    startTransition(async () => {
      showAsRead(notification.id);
      const result = await markNotificationAsRead(notification.id);
      if (!result.success) toast.error(result.message);
      await refresh();
    });
  }

  function markAllAsRead() {
    startMarkingAll(async () => {
      showAsRead("all");
      const result = await markAllNotificationsAsRead();
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
      await refresh();
    });
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: notifications.length },
    { key: "unread", label: "No leídas", count: unreadCount },
  ];

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Notificaciones</h1>
        <Button
          type="button"
          variant="outline"
          onClick={markAllAsRead}
          disabled={unreadCount === 0 || isMarkingAll}
          loading={isMarkingAll}
          className="w-full sm:w-auto"
        >
          {!isMarkingAll && <CheckCheck className="size-4" />}
          Marcar todas como leídas
        </Button>
      </div>

      <nav aria-label="Filtrar notificaciones" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex min-w-max gap-1 border-b border-neutral-200">
          {tabs.map(({ key, label, count }) => {
            const isActive = key === tab;
            return (
              <li key={key}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setTab(key);
                    setPage(0);
                  }}
                  className={cn(
                    "-mb-px flex min-h-12 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors md:min-h-10",
                    isActive
                      ? "border-primary-500 text-primary-700"
                      : "border-transparent text-neutral-500 hover:text-neutral-800"
                  )}
                >
                  {label}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                      isActive ? "bg-primary-100 text-primary-700" : "bg-neutral-100 text-neutral-500"
                    )}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="flex-1">
          {visible.length === 0 ? (
            <div className="p-4">
              {tab === "unread" && notifications.length > 0 ? (
                <ListEmptyState
                  icon={CheckCheck}
                  title="Estás al día"
                  description="No tenés notificaciones sin leer."
                />
              ) : (
                <ListEmptyState
                  icon={BellOff}
                  title="Todavía no tenés notificaciones"
                  description="Acá vas a ver los avisos sobre la actividad de tu cuenta."
                />
              )}
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {visible.map((notification) => (
                <li key={notification.id}>
                  <NotificationRow notification={notification} onRead={markAsRead} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-neutral-100 px-4 py-3 text-sm text-neutral-600 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <Bell className="size-4 text-neutral-400" aria-hidden="true" />
            <span>
              Mostrando <span className="font-semibold text-neutral-900">{visible.length}</span> de{" "}
              <span className="font-semibold text-neutral-900">{filtered.length}</span> notificaciones
            </span>
          </p>
          <div className="flex items-center gap-1 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Página anterior"
              className="flex size-12 items-center justify-center rounded-lg text-neutral-600 hover:bg-primary-50 hover:text-primary-600 disabled:opacity-30 md:size-9"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="tabular-nums">
              {currentPage + 1} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              aria-label="Página siguiente"
              className="flex size-12 items-center justify-center rounded-lg text-neutral-600 hover:bg-primary-50 hover:text-primary-600 disabled:opacity-30 md:size-9"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
