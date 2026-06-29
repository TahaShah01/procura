export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[var(--background)]">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[var(--sidebar-bg)] border-r border-[var(--border)] flex-col justify-center p-16 relative overflow-hidden">
        {/* Subtle abstract background element */}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-tr from-[var(--primary-soft)] to-transparent opacity-20 pointer-events-none"></div>

        <div className="relative z-10 flex flex-col justify-between h-full max-w-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[var(--radius-btn)] bg-[var(--primary)] flex items-center justify-center shadow-[var(--shadow-sm)]">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <div>
              <p className="text-[var(--text-primary)] font-bold text-lg leading-none">Procura</p>
              <p className="text-[var(--text-muted)] text-xs leading-none mt-1">Smart Procurement</p>
            </div>
          </div>

          <div className="my-16">
            <h2 className="text-4xl font-bold text-[var(--text-primary)] leading-tight tracking-tight">
              Simplify Vendor Management &amp; Quotation Process
            </h2>
            <p className="mt-6 text-[var(--text-secondary)] text-lg leading-relaxed">
              Centralize your vendor data, manage quotations, and make smarter procurement decisions.
            </p>
            <div className="mt-12 space-y-5">
              {[
                { label: "Secure", icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" },
                { label: "Reliable", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { label: "Efficient", icon: "M13 10V3L4 14h7v7l9-11h-7z" }
              ].map((feat) => (
                <div key={feat.label} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-[var(--radius-btn)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] bg-[var(--surface)]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feat.icon} />
                    </svg>
                  </div>
                  <span className="text-[var(--text-primary)] font-medium text-sm">{feat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[var(--text-muted)] text-sm">© 2026 Procura. All rights reserved.</p>
        </div>
      </div>

      {/* Right auth panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[var(--background)]">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
