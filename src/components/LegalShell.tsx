import type { ReactNode } from "react";

import { SiteFooter, SiteNav } from "./SiteChrome";

interface LegalShellProps {
  title: string;
  updated: string;
  children: ReactNode;
}

export function LegalShell({ title, updated, children }: LegalShellProps) {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]">
      <SiteNav />
      <main>
        <section className="border-b border-[var(--color-border-secondary)]">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
            <h1 className="m-0 text-4xl text-[var(--color-text)] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-sm text-[var(--color-text-tertiary)]">Last updated {updated}</p>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
            <div className="prose-pb space-y-8 text-base leading-7 text-[var(--color-text-secondary)]">
              {children}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="m-0 text-2xl text-[var(--color-text)]">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
