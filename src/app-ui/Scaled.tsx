import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** Where the screens can be used. On anything smaller they are too small to press, and are only looked at. */
const USABLE = "(min-width: 1024px)";

/**
 * Draws a screen of the app as it is on a desktop, and shrinks it where there is less room than that. The app is made
 * for desktops, so its screens are never rearranged to fit a phone.
 */
export function Scaled({ width, label, className, children }: { /** The narrowest the screen is drawn at, in pixels. */ width: number; label: string; className?: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number>();
  const [usable, setUsable] = useState(() => window.matchMedia(USABLE).matches);

  useLayoutEffect(() => {
    const box = outer.current!;
    const screen = inner.current!;
    const measure = () => {
      const next = Math.min(1, box.clientWidth / width);
      setScale(next);
      setHeight(screen.offsetHeight * next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(screen);
    const query = window.matchMedia(USABLE);
    const change = () => setUsable(query.matches);
    query.addEventListener("change", change);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", change);
    };
  }, [width]);

  return (
    <div ref={outer} role={usable ? undefined : "img"} aria-label={usable ? undefined : label} className={`relative w-full min-w-0 ${className ?? ""}`} style={{ height }}>
      <div ref={inner} inert={!usable} className="absolute left-0 top-0 w-full origin-top-left" style={{ minWidth: width, transform: scale < 1 ? `scale(${scale})` : undefined }}>
        {children}
      </div>
    </div>
  );
}
