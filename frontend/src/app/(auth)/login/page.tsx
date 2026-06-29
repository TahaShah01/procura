"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Shield, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const result = await login(email, password, rememberMe);

    if (result.success) {
      router.push("/dashboard");
    } else {
      setError(result.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] p-4">
      <div className="w-full max-w-[420px]">
        {/* Logo/Brand */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[var(--color-brand)] rounded-xl flex items-center justify-center shadow-lg shadow-[var(--color-brand)]/20">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              Procura
            </span>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-[var(--color-card)] rounded-2xl border border-[var(--color-border)] shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          <div className="p-8 pb-6">
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">
              Sign in to your account
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-2">
              Enter your corporate email to access the procurement portal.
            </p>

            {error && (
              <div className="mt-6 flex items-start gap-3 rounded-xl bg-[var(--color-danger)]/10 p-4 border border-[var(--color-danger)]/20 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="h-5 w-5 text-[var(--color-danger)] shrink-0 mt-0.5" />
                <p className="text-[13px] font-medium text-[var(--color-danger)] leading-relaxed">
                  {error}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="space-y-2">
                <label className="text-[13px] font-medium text-[var(--color-text-primary)]">
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-[var(--color-text-primary)]">
                    Password
                  </label>
                  {/* Forgot password stub */}
                  <a href="#" className="text-[12px] font-medium text-[var(--color-brand)] hover:underline">
                    Forgot password?
                  </a>
                </div>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[var(--color-border)] text-[var(--color-brand)] focus:ring-[var(--color-brand)]"
                />
                <label htmlFor="remember" className="text-[13px] text-[var(--color-text-secondary)] cursor-pointer select-none">
                  Remember me for 7 days
                </label>
              </div>

              <Button
                type="submit"
                className="w-full h-11 text-[14px] font-medium mt-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                    Signing in...
                  </div>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </div>

          <div className="bg-[var(--color-surface)] px-8 py-5 border-t border-[var(--color-border)] text-center">
            <p className="text-[13px] text-[var(--color-text-muted)]">
              Authorized personnel only. All access is logged.
            </p>
          </div>
        </div>

        {/* Features / Trust markers */}
        <div className="mt-8 flex items-center justify-center gap-6 text-[12px] text-[var(--color-text-muted)]">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
            <span>Secure SSL</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
            <span>Enterprise Grade</span>
          </div>
        </div>
      </div>
    </div>
  );
}
