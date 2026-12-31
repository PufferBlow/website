import { Link } from "react-router-dom";

import { PufferblowBrand } from "./PufferblowBrand";

export const GITHUB_URL = "https://github.com/pufferblow/pufferblow";

export const DOCS_URL = `${GITHUB_URL}/tree/main/docs`;

export const ROADMAP_URL = `${GITHUB_URL}/blob/main/docs/roadmap.md`;

const navLink =
  "rounded-md px-2 py-2 sm:px-3 text-sm text-text-secondary transition-colors hover:bg-hover hover:text-text";

export function SiteNav() {
  return (
    <nav className="top-0 z-40 sm:sticky border-b border-border-secondary bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 rounded-md" aria-label="Pufferblow home">
          <PufferblowBrand size={36} titleClassName="!text-2xl" />
        </Link>
        <div className="flex items-center gap-1">
          <a href={DOCS_URL} className={navLink}>
            Docs
          </a>
          <a href={GITHUB_URL} className={navLink}>
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}

export function SiteFooter() {
  const link = "py-2 transition-colors hover:text-text";
  return (
    <footer className="border-t border-border-secondary">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-10 text-sm text-text-tertiary sm:px-6 lg:px-8">
        <p className="m-0">Pufferblow is free software under the GPL-3.0 license.</p>
        <div className="-my-2 flex flex-wrap gap-x-5">
          <a href={GITHUB_URL} className={link}>
            Source
          </a>
          <a href={ROADMAP_URL} className={link}>
            Roadmap
          </a>
          <Link to="/terms" className={link}>
            Terms
          </Link>
          <Link to="/privacy" className={link}>
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
