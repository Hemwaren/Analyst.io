"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { NotificationRow } from "@/lib/types";
import { formatRelative } from "@/lib/utils/dates";
import { cn } from "@/lib/utils/cn";

export default function NotificationsMenu({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const load = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(15);
      setNotifications((data as NotificationRow[]) ?? []);
      setLoaded(true);
    } catch {
      setLoaded(true);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const markAllRead = async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
      setNotifications((current) => current.map((notification) => ({ ...notification, read: true })));
    } catch {
      // Non-blocking
    }
  };

  const markRead = async (id: string) => {
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.from("notifications").update({ read: true }).eq("id", id);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id ? { ...notification, read: true } : notification
        )
      );
    } catch {
      // Non-blocking
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current);
          if (!open) load();
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-[10px] text-muted transition hover:bg-softer hover:text-primary"
        aria-label="Notifications"
      >
        <Bell size={17} />
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[9.5px] font-bold text-white shadow-purple-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-11 z-50 w-80 animate-rise overflow-hidden rounded-card border border-line bg-surface shadow-purple-lg">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h3 className="text-xs font-bold text-ink">Notifications</h3>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline"
              >
                <CheckCheck size={12} />
                Mark all read
              </button>
            ) : null}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {!loaded ? (
              <p className="px-4 py-6 text-center text-xs text-muted">Loading notifications</p>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-8 text-center">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-softer text-primary">
                  <Inbox size={16} />
                </span>
                <p className="mt-2.5 text-xs font-semibold text-ink">No notifications yet</p>
                <p className="mt-1 text-[11px] text-muted">Workspace activity will appear here.</p>
              </div>
            ) : (
              <ul>
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => markRead(notification.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-softer",
                        !notification.read && "bg-softer/60"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                          notification.read ? "bg-gray-300" : "bg-primary"
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-ink">{notification.title}</span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                          {notification.message}
                        </span>
                        <span className="mt-1 block text-[10px] text-gray-400">
                          {formatRelative(notification.created_at)}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
