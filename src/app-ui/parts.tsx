import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Bell, Pin, Search } from "lucide-react";
import { cn, RoleBadge } from "@pufferblow/spines";

import type { Person } from "./people";

/** Pieces every rebuilt screen shares. Class names are the client's own, so that a screen here measures the same as there. */

/** A window onto the app. Screens inside it answer to its width, as the app does to its window's. */
export function AppFrame({ label, className, children, frameRef, style }: { label: string; className?: string; children: ReactNode; frameRef?: RefObject<HTMLDivElement | null>; style?: CSSProperties }) {
  return (
    <div ref={frameRef} role="group" aria-label={label} style={style} className={cn("pb-app @container relative isolate overflow-hidden rounded-xl bg-background text-base text-text shadow-[0_0_0_1px_var(--color-border)]", className)}>
      {children}
    </div>
  );
}

/** A control the app has and this page does not rebuild: drawn, but not a button, so nothing pretends to work. */
export function Still({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span aria-hidden="true" className={className} style={style}>
      {children}
    </span>
  );
}

/** Whether an element has come into view yet. */
export function useSeen(ref: RefObject<Element | null>): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setSeen(true), { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, seen]);
  return seen;
}

export function Avatar({ src, size = 40, online, inCall, speaking, muted, frame, ringColor = "var(--color-surface)", className }: { src: string; size?: number; online?: boolean; inCall?: boolean; speaking?: boolean; muted?: boolean; frame?: string; ringColor?: string; className?: string }) {
  const dot = Math.max(10, Math.round(size * 0.3));
  const ring = speaking ? undefined : muted ? `0 0 0 2px ${ringColor}, 0 0 0 4px var(--color-text)` : frame !== "none" ? frame : undefined;
  return (
    <span aria-hidden="true" className={cn("relative block shrink-0 rounded-full", speaking && "pb-anim-speaking", className)} style={{ width: size, height: size, boxShadow: ring, ["--pb-ring-gap" as string]: ringColor }}>
      <img src={src} alt="" width={size} height={size} draggable={false} className="block size-full rounded-full object-cover" />
      {(online || inCall) && (
        <span className="absolute -bottom-px -right-px rounded-full" style={{ width: dot, height: dot, background: inCall ? "#9fd487" : "#f2f2f2", boxShadow: `0 0 0 3px ${ringColor}` }} />
      )}
    </span>
  );
}

/** A name in the font and colours its owner chose. */
export function nameStyle({ look, colour }: Person): CSSProperties {
  return {
    color: colour,
    ...(look.settings.name_font !== "barlow" && { font: look.nameStyle.fontSmall, letterSpacing: look.nameStyle.letterSpacing, textTransform: look.nameStyle.textTransform }),
    ...look.namePaint,
  };
}

export function PersonBadge({ person, size }: { person: Person; size: number }) {
  return person.role ? <RoleBadge badge={person.role.badge} size={size} label={person.role.name} /> : null;
}

const headerIcon = "grid h-8 w-8 shrink-0 place-items-center rounded-md text-text-tertiary";

export function HeaderIcon({ children, className }: { children: ReactNode; className?: string }) {
  return <Still className={cn(headerIcon, className)}>{children}</Still>;
}

export function HeaderSearch({ label, className }: { label: string; className?: string }) {
  return (
    <Still className={cn("flex h-8 w-[190px] items-center gap-2 rounded-pill bg-surface-secondary pl-3 pr-1 text-sm text-text-muted @max-xl:hidden", className)}>
      <Search size={15} className="shrink-0 text-text-tertiary" />
      <span className="truncate">Search {label}</span>
    </Still>
  );
}

export const MuteIcon = () => (
  <HeaderIcon>
    <Bell size={17} />
  </HeaderIcon>
);
export const PinIcon = () => (
  <HeaderIcon>
    <Pin size={17} />
  </HeaderIcon>
);

/** The time now, the way the messages around it are written. */
export const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Runs things later, and forgets them if the screen goes away first. */
export function useLater() {
  const timers = useRef(new Set<number>());
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);
  return useRef((run: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      run();
    }, ms);
    timers.current.add(id);
  }).current;
}
