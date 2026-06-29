"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import { INotification } from "@/types";
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Check,
  X,
} from "lucide-react";

interface TopNavigationProps {
  setSidebarOpen: (v: boolean) => void;
}

export function TopNavigation({ setSidebarOpen }: TopNavigationProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  // ──── Profile Dropdown ────────────────────────────
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // ──── Notification Bell ───────────────────────────
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications?limit=5");
      if (res.data.success) {
        setNotifications(res.data.data.items);
        setUnreadCount(res.data.data.unreadCount);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const NOTIF_TYPE_COLORS = {
    info: "var(--color-brand)",
    success: "var(--color-success)",
    warning: "var(--color-warning)",
    error: "var(--color-danger)",
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-card)] px-6">
      {/* Left: Mobile menu */}
      <button
        className="md:hidden p-2 rounded-[var(--radius-sm)] hover:bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* ──── Notification Bell ──── */}
        <div ref={notifRef} className="relative">
          <button
            className="relative p-2 rounded-[var(--radius-sm)] hover:bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors"
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-danger)] text-[9px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-96 bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
                <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-[var(--color-brand)] hover:underline font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="h-8 w-8 text-[var(--color-text-muted)] mx-auto mb-2" />
                    <p className="text-[13px] text-[var(--color-text-secondary)]">
                      No notifications yet.
                    </p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      className={`flex gap-3 px-4 py-3 border-b border-[var(--color-border)] last:border-b-0 cursor-pointer transition-colors hover:bg-[var(--color-surface)] ${
                        !notif.isRead ? "bg-[var(--color-brand)]/[0.03]" : ""
                      }`}
                      onClick={() => {
                        if (!notif.isRead) handleMarkRead(notif._id);
                        if (notif.entity === "QuotationRequest" && notif.entityId) {
                          router.push(`/quotations/${notif.entityId}`);
                          setNotifOpen(false);
                        }
                      }}
                    >
                      <div
                        className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0"
                        style={{
                          backgroundColor: `${NOTIF_TYPE_COLORS[notif.type]}15`,
                          color: NOTIF_TYPE_COLORS[notif.type],
                        }}
                      >
                        <Bell className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-medium text-[var(--color-text-primary)] truncate">
                            {notif.title}
                          </p>
                          {!notif.isRead && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand)] flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[12px] text-[var(--color-text-secondary)] mt-0.5 line-clamp-2">
                          {notif.message}
                        </p>
                        <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                          {new Date(notif.createdAt).toLocaleString("en-US", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* ──── Profile Dropdown ──── */}
        <div ref={profileRef} className="relative">
          <button
            className="flex items-center gap-2.5 px-2 py-1.5 rounded-[var(--radius-md)] hover:bg-[var(--color-surface)] transition-colors"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
          >
            <div className="h-8 w-8 rounded-full bg-[var(--color-brand)]/10 border border-[var(--color-brand)]/20 flex items-center justify-center text-[12px] font-bold text-[var(--color-brand)]">
              {user?.fullName?.charAt(0) || "U"}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-[13px] font-medium text-[var(--color-text-primary)] leading-none">
                {user?.fullName || "User"}
              </p>
              <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                {user?.role || "—"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--color-text-muted)] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-60 bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[var(--color-border)]">
                <p className="text-[13px] font-medium text-[var(--color-text-primary)]">
                  {user?.fullName}
                </p>
                <p className="text-[11px] text-[var(--color-text-muted)]">{user?.email}</p>
                <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                  Last Login:{" "}
                  {user?.lastLogin
                    ? new Date(user.lastLogin).toLocaleString("en-US", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "—"}
                </p>
              </div>

              <div className="py-1">
                <Link
                  href="/profile"
                  className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] transition-colors"
                  onClick={() => setProfileOpen(false)}
                >
                  <User className="h-4 w-4" />
                  My Profile
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] transition-colors"
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
              </div>

              <div className="py-1 border-t border-[var(--color-border)]">
                <button
                  className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 transition-colors w-full"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
