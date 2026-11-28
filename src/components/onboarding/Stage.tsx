import { useEffect, useRef, useState, type ReactNode } from "react";

/** Design size of the original mockups. Every screen is laid out at this size and scaled to fit. */
export const DESIGN_W = 1672;
export const DESIGN_H = 941;

export function Stage({ children, reserve = 72 }: { children: ReactNode; reserve?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = window.innerHeight - reserve;
      setScale(Math.min(w / DESIGN_W, Math.max(h, 320) / DESIGN_H));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [reserve]);

  const s = scale ?? 1;
  return (
    <div ref={wrap} className="flex w-full justify-center">
      <div
        className="relative overflow-hidden bg-background shadow-sm"
        style={{ width: DESIGN_W * s, height: DESIGN_H * s, opacity: scale ? 1 : 0 }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${s})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
