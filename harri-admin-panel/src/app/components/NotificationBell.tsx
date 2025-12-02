"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export type NotificationType =
  | "order"
  | "application"
  | "message"
  | "business_inquiry"
  | "dealer_application";

export interface NotificationItem {
  id: string | number;
  type: NotificationType;
  title: string;
  description?: string;
  createdAt?: string;
  link?: string;
  read?: boolean;
}

interface NotificationBellProps {
  fetchNotifications: () => Promise<NotificationItem[]>;
}

const typeLabel: Record<NotificationType, string> = {
  order: "Order",
  application: "Application",
  message: "Message",
  business_inquiry: "Business Inquiry",
  dealer_application: "Dealer Application",
};

const NotificationBell: React.FC<NotificationBellProps> = ({ fetchNotifications }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  const unreadCount = items.filter((n) => !n.read).length;

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchNotifications();
      setItems(data || []);
    } catch (e) {
      console.error("Failed to load notifications", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && items.length === 0 && !loading) {
      load();
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative w-[40px] h-[40px] rounded-md text-gray-600 border border-gray-200 flex items-center justify-center hover:bg-gray-50"
        aria-label="Notifications"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M10 2a4 4 0 00-4 4v1.586l-.707 3.536A1 1 0 006.26 13h7.48a1 1 0 00.967-1.878L14 7.586V6a4 4 0 00-4-4z" />
          <path d="M8 14a2 2 0 104 0H8z" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[11px] leading-none">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-md border border-gray-100 z-50">
          <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
            <span className="font-semibold text-sm">Notifications</span>
            <button
              type="button"
              className="text-xs text-blue-600 hover:underline"
              onClick={load}
            >
              Refresh
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {loading && items.length === 0 && (
              <div className="px-4 py-3 text-sm text-gray-500">Loading…</div>
            )}
            {!loading && items.length === 0 && (
              <div className="px-4 py-3 text-sm text-gray-500">No new notifications.</div>
            )}
            {items.map((n) => (
              <div
                key={`${n.type}-${n.id}`}
                className="px-4 py-3 text-sm hover:bg-gray-50 border-b border-gray-50 last:border-b-0"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100 text-[11px] font-semibold uppercase">
                      {typeLabel[n.type][0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-gray-800 truncate">
                        {typeLabel[n.type]}: {n.title}
                      </span>
                      {n.createdAt && (
                        <span className="text-[11px] text-gray-400 whitespace-nowrap">
                          {n.createdAt}
                        </span>
                      )}
                    </div>
                    {n.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                        {n.description}
                      </p>
                    )}
                    {n.link && (
                      <Link
                        href={n.link}
                        className="mt-1 inline-flex text-xs text-blue-600 hover:underline"
                      >
                        View
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
