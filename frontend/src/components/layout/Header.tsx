// Dummy legacy Header to prevent old pages from breaking compilation
import React from "react";

export function Header(props: any) {
  return (
    <div className="p-6 border-b border-[var(--color-border)]">
      <h1 className="text-2xl font-bold">{props.title || "Legacy Page"}</h1>
      <p className="text-[var(--color-text-secondary)] mt-1">{props.subtitle}</p>
    </div>
  );
}
