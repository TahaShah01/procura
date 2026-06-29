"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { UserRole } from "@/types";
import { ShieldAlert } from "lucide-react";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        setIsAuthorized(false);
      } else {
        setIsAuthorized(true);
      }
    }
  }, [user, isLoading, allowedRoles, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--color-background)]">
        <div className="animate-spin h-8 w-8 rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-brand)]"></div>
      </div>
    );
  }

  if (!isAuthorized && user) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-300">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-danger)]/10 text-[var(--color-danger)] mb-6">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">Permission Denied</h2>
        <p className="text-[14px] text-[var(--color-text-secondary)] max-w-md mb-8">
          You do not have the required permissions to view this page. If you believe this is an error, please contact your system administrator.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="h-10 px-6 rounded-[var(--radius-btn)] bg-[var(--color-brand)] text-white text-[14px] font-medium hover:bg-[var(--color-brand-hover)] transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (!isAuthorized) return null;

  return <>{children}</>;
}
