// Small interaction details: line reveals, digit roll-ups, blurred text swaps,
// magnetic buttons, blur-up images, toasts and a self-drawing check.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties, ImgHTMLAttributes, ReactNode } from "react";

const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Headline whose lines rise out of a mask one after another, the later lines trailing. */
export function Lines({ lines, delay = 0, step = 0.11 }: { lines: ReactNode[]; delay?: number; step?: number }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="sp-line">
          <span style={{ animationDelay: `${delay + i * step}s` }}>{line}</span>
        </span>
      ))}
    </>
  );
}

/** A number whose digits roll up into place, each one a beat after the last. */
export function RollNumber({ value, delay = 0, pad = 0 }: { value: number; delay?: number; pad?: number }) {
  const digits = String(value).padStart(pad, "0").split("");
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setShown(true), delay * 1000);
    return () => window.clearTimeout(id);
  }, [delay]);
  return (
    <span className="sp-roll" aria-label={String(value)}>
      {digits.map((d, i) => (
        <span key={i} className="sp-roll__digit" aria-hidden>
          <span
            className="sp-roll__col"
            style={{ transform: `translateY(${shown ? -Number(d) : 0}em)`, transitionDelay: `${i * 0.09}s` }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Swaps text with a soft blur: the old value blurs out while the new one sharpens in. */
export function BlurSwap({ value, children }: { value: string; children?: ReactNode }) {
  const [prev, setPrev] = useState<{ value: string; node: ReactNode } | null>(null);
  const current = useRef<{ value: string; node: ReactNode }>({ value, node: children ?? value });
  useEffect(() => {
    if (current.current.value === value) {
      current.current.node = children ?? value;
      return;
    }
    setPrev(current.current);
    current.current = { value, node: children ?? value };
    const id = window.setTimeout(() => setPrev(null), 450);
    return () => window.clearTimeout(id);
  }, [value, children]);
  return (
    <span className="sp-swap">
      {prev && (
        <span key={`out-${prev.value}`} className="sp-swap__out" aria-hidden>
          {prev.node}
        </span>
      )}
      <span key={`in-${value}`} className={prev ? "sp-swap__in" : undefined}>
        {children ?? value}
      </span>
    </span>
  );
}

/** Pulls an element a little toward the cursor while it is hovered (mouse and trackpad only). */
export function useMagnetic<T extends HTMLElement>(strength = 0.28) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const leave = () => {
      el.style.translate = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}

/** Shows a shimmering placeholder, then hands off to the image as it sharpens in from a blur. */
export function LoadImg({ className, style, ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);
  return (
    <span className={`sp-load${loaded ? " is-loaded" : ""}`} style={style as CSSProperties}>
      <img ref={ref} {...rest} className={className} onLoad={() => setLoaded(true)} />
    </span>
  );
}

/** A small notice at the bottom of the screen. It arrives gently and leaves quickly. */
export function useToast() {
  const [toast, setToast] = useState<{ id: number; text: string; leaving: boolean } | null>(null);
  const timers = useRef<number[]>([]);
  const show = useCallback((text: string) => {
    timers.current.forEach(window.clearTimeout);
    const id = Date.now();
    setToast({ id, text, leaving: false });
    timers.current = [
      window.setTimeout(() => setToast((t) => (t && t.id === id ? { ...t, leaving: true } : t)), 2200),
      window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2400),
    ];
  }, []);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  // Rendered into <body> so it sits at the bottom of the screen, not inside the page's scroll area
  const node = toast
    ? createPortal(
        <div key={toast.id} className={`sp-toast${toast.leaving ? " is-leaving" : ""}`} role="status">
          <DrawCheck /> {toast.text}
        </div>,
        document.body
      )
    : null;
  return [node, show] as const;
}

/** A check mark that draws itself. */
export function DrawCheck({ size = 14 }: { size?: number }) {
  return (
    <svg className="sp-check" width={size} height={size} viewBox="0 0 16 16" aria-hidden>
      <circle cx="8" cy="8" r="7.25" />
      <path d="M4.8 8.3l2.1 2.1 4.3-4.6" />
    </svg>
  );
}


/** True while the screen matches a media query, e.g. "(max-width: 720px)". */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}
