/* eslint-disable */
// @ts-nocheck
"use client";
import { apiFetch } from "@/lib/api";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const router = useRouter();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) { setError("Password must be at least 8 characters"); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); return; }
    if (!token) { setError("Invalid or missing reset token"); return; }
    setIsLoading(true);
    const res = await apiFetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: form.password }),
    });
    const data = await res.json();
    setIsLoading(false);
    if (data.success) { setSuccess(true); setTimeout(() => router.push("/login"), 2500); }
    else { setError(data.message); }
  };

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[var(--error-light)] flex items-center justify-center mx-auto">
          <svg className="w-7 h-7 text-[var(--error)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Invalid Reset Link</h2>
        <p className="text-sm text-[var(--text-muted)]">This reset link is invalid or has expired.</p>
        <Link href="/forgot-password" className="inline-block text-sm text-[var(--primary)] hover:underline">Request a new link</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[var(--success-light)] flex items-center justify-center mx-auto">
          <svg className="w-7 h-7 text-[var(--success)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-[var(--text-primary)]">Password Reset!</h2>
        <p className="text-sm text-[var(--text-muted)]">Your password has been updated. Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Set New Password</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">Choose a strong new password for your account.</p>
      </div>
      <div className="bg-[var(--surface)] rounded-[var(--radius-lg)] border border-[var(--border-light)] p-8 shadow-[var(--shadow-md)]">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-[var(--radius-sm)] bg-[var(--error-light)] border border-[var(--error-border)] text-sm text-[var(--error)]">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--text-primary)]">New Password <span className="text-[var(--error)]">*</span></label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Min. 8 characters"
                required
                className="w-full px-3 py-2.5 pr-10 text-sm bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] rounded-[var(--radius-sm)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
              />
              <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--text-primary)]">Confirm Password <span className="text-[var(--error)]">*</span></label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
              placeholder="Repeat new password"
              required
              className="w-full px-3 py-2.5 text-sm bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] rounded-[var(--radius-sm)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
            />
          </div>
          <button type="submit" disabled={isLoading}
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-[var(--radius-sm)] transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {isLoading && <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>}
            Reset Password
          </button>
        </form>
      </div>
      <p className="text-center text-sm text-[var(--text-muted)] mt-6">
        <Link href="/login" className="text-[var(--primary)] font-medium hover:underline">Back to Sign In</Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-[var(--text-muted)]">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
