"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getUnreadNotificationCount } from "@/lib/actions/notifications";

const POLL_INTERVAL_MS = 30_000;

interface UnreadCountContextValue {
  count: number;
  refresh: () => Promise<void>;
}

const UnreadCountContext = createContext<UnreadCountContextValue>({
  count: 0,
  refresh: async () => {},
});

export function useUnreadCount() {
  return useContext(UnreadCountContext);
}

interface UnreadCountProviderProps {
  initialCount: number;
  // The notifications page reloads its list when new ones arrive.
  notificationsHref?: string;
  children: React.ReactNode;
}

export function UnreadCountProvider({ initialCount, notificationsHref, children }: UnreadCountProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [count, setCount] = useState(initialCount);
  const countRef = useRef(initialCount);

  const refresh = useCallback(async () => {
    const next = await getUnreadNotificationCount();
    // The session is no longer valid: reloading lets the proxy end it.
    if (next === null) {
      router.refresh();
      return;
    }

    const arrived = next > countRef.current;
    countRef.current = next;
    setCount(next);
    if (arrived && pathname === notificationsHref) router.refresh();
  }, [pathname, notificationsHref, router]);

  // The tab asks only while it is visible, and asks again as soon as it comes back.
  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) refresh();
    }, POLL_INTERVAL_MS);
    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return <UnreadCountContext.Provider value={{ count, refresh }}>{children}</UnreadCountContext.Provider>;
}
