/* eslint-disable */
// @ts-nocheck
"use client";
import { apiFetch } from "@/lib/api";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) { setError("Email is required"); return; }
    setIsLoading(true);
    const res = await apiFetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setIsLoading(false);
    if (data.success) { setSent(true); }
    else { setError(data.message); }
  };

  if (sent) {
    return (
      <div className="w-full text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-[var(--primary-light)] flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Check your email</h2>
          <p className="text-sm text-[var(--text-muted)] mt-2">
            If an account exists for <strong>{email}</strong>, you will receive a password reset link shortly.
          </p>
        </div>
        <Link href="/login"
          className="inline-flex items-center gap-2 text-sm text-[var(--primary)] hover:underline">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Forgot Password?</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Enter your email and we'll send you a reset link.
        </p>
      </div>

      <div className="bg-[var(--surface)] rounded-[var(--radius-lg)] border border-[var(--border-light)] p-8 shadow-[var(--shadow-md)]">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-[var(--radius-sm)] bg-[var(--error-light)] border border-[var(--error-border)] text-sm text-[var(--error)]">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--text-primary)]">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@company.com"
              required
              autoComplete="email"
              className="w-full px-3 py-2.5 text-sm bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] rounded-[var(--radius-sm)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-[var(--radius-sm)] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isLoading && (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            Send Reset Link
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-[var(--text-muted)] mt-6">
        <Link href="/login" className="text-[var(--primary)] font-medium hover:underline flex items-center justify-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
