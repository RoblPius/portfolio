import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Img, Preset } from "~/configs/portfolio";

/**
 * Spurgeon's images as cards moving in 3D space: rings, rolls, tilted grids,
 * fly-through fields, cursor trails and stacked reveals. Plus the lightbox.
 */

export const ease = [0.16, 1, 0.3, 1] as const;

// Deterministic "random" so layouts don't jump between renders
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Repeat or thin out a list of images to exactly `count` items. */
export function fill(images: Img[], count: number): Img[] {
  if (images.length === 0) return [];
  if (images.length >= count) {
    const step = images.length / count;
    return Array.from({ length: count }, (_, i) => images[Math.floor(i * step)]);
  }
  return Array.from({ length: count }, (_, i) => images[i % images.length]);
}

function Card({ img, style, natural }: { img: Img; style?: CSSProperties; natural?: boolean }) {
  return (
    <div
      className={`m3d-card${img.cutout ? " is-cutout" : ""}`}
      style={natural ? { aspectRatio: `${img.w} / ${img.h}`, ...style } : style}
    >
      <img src={img.thumb} alt="" loading="lazy" draggable={false} />
    </div>
  );
}

function Ring({ images }: { images: Img[] }) {
  const items = fill(images, Math.min(12, Math.max(9, images.length)));
  const n = items.length;
  const radius = (n / (2 * Math.PI)) * 1.16;
  return (
    <div className="m3d m3d--ring">
      <div className="m3d-ring">
        {items.map((img, i) => (
          <Card
            key={i}
            img={img}
            style={{ transform: `translate(-50%,-50%) rotateY(${(360 / n) * i}deg) translateZ(calc(var(--cw) * ${radius.toFixed(3)}))` }}
          />
        ))}
      </div>
    </div>
  );
}

function Roll({ images }: { images: Img[] }) {
  const items = fill(images, Math.min(14, Math.max(10, images.length)));
  const dur = 15;
  return (
    <div className="m3d m3d--roll">
      {items.map((img, i) => (
        <Card key={i} img={img} style={{ ["--dur" as string]: `${dur}s`, animationDelay: `${-(i / items.length) * dur}s` }} />
      ))}
    </div>
  );
}

function Grid({ images }: { images: Img[] }) {
  const set = fill(images, 28);
  const items = [...set, ...set]; // two copies so the pan loops seamlessly
  return (
    <div className="m3d m3d--grid">
      <div className="m3d-tilt">
        <div className="m3d-pan">
          {items.map((img, i) => (
            <Card key={i} img={img} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Field({
  images,
  count = 18,
  duration = 16,
  clear = 16,
}: {
  images: Img[];
  count?: number;
  duration?: number;
  /** How far from the centre (in % of width) cards keep, so headlines stay clear */
  clear?: number;
}) {
  const items = useMemo(() => fill(images, count), [images, count]);
  return (
    <div className="m3d m3d--field" style={{ ["--clear" as string]: clear }}>
      {items.map((img, i) => {
        // Horizontal position is worked out in CSS from --clear, so small screens can widen the gap
        const side = rnd(i * 3 + 1) > 0.5 ? 1 : -1;
        const spread = rnd(i * 5 + 2);
        const y = (rnd(i * 7 + 3) - 0.5) * 84;
        return (
          <Card
            key={i}
            img={img}
            natural
            style={{
              ["--side" as string]: side,
              ["--spread" as string]: spread.toFixed(3),
              ["--y" as string]: `${y.toFixed(1)}cqh`,
              ["--rot" as string]: `${((rnd(i * 11 + 4) - 0.5) * 26).toFixed(1)}deg`,
              ["--dur" as string]: `${duration}s`,
              width: `calc(var(--cw) * ${(0.75 + rnd(i * 13 + 5) * 0.6).toFixed(2)})`,
              animationDelay: `${-(i / items.length) * duration}s`,
            }}
          />
        );
      })}
    </div>
  );
}

type TrailCard = { id: number; x: number; y: number; img: Img; rot: number };

function Trail({ images }: { images: Img[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cards, setCards] = useState<TrailCard[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el || images.length === 0) return;
    let raf = 0;
    let id = 0;
    let last = { x: -9999, y: -9999 };
    let mouse: { x: number; y: number } | null = null;
    let mouseAt = 0;
    const start = performance.now();
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      mouseAt = performance.now();
    };
    el.addEventListener("pointermove", onMove);
    const tick = (now: number) => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      let p: { x: number; y: number };
      if (mouse && now - mouseAt < 1600) p = mouse;
      else {
        // No cursor: draw a lazy figure-eight on its own
        const t = (now - start) / 1000;
        p = { x: w / 2 + Math.sin(t * 0.8) * w * 0.33, y: h / 2 + Math.sin(t * 1.6) * h * 0.26 };
      }
      if (Math.hypot(p.x - last.x, p.y - last.y) > Math.max(46, Math.min(w, h) * 0.12)) {
        last = p;
        const n = id++;
        setCards((c) => [...c.slice(-13), { id: n, x: p.x, y: p.y, img: images[n % images.length], rot: (rnd(n) - 0.5) * 18 }]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
    };
  }, [images]);

  return (
    <div ref={ref} className="m3d m3d--trail">
      {cards.map((c) => (
        <Card key={c.id} img={c.img} style={{ left: c.x, top: c.y, ["--rot" as string]: `${c.rot}deg` }} />
      ))}
    </div>
  );
}

function RevealStack({ images }: { images: Img[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => v + 1), 2300);
    return () => window.clearInterval(id);
  }, []);
  if (images.length === 0) return null;
  const ks = [-1, 0, 1, 2, 3, 4].map((d) => i + d).filter((k) => k >= 0);
  return (
    <div className="m3d m3d--reveal">
      {ks.map((k) => {
        const d = k - i;
        const img = images[k % images.length];
        let transform: string;
        let opacity = 1;
        if (d < 0) {
          transform = "translate(-50%,-50%) translate3d(-75%,-14%,160px) rotateZ(-16deg) rotateY(24deg)";
          opacity = 0;
        } else {
          const dd = Math.min(d, 3);
          transform = `translate(-50%,-50%) translate3d(${dd * 9}%, ${-dd * 6}%, ${-dd * 90}px) rotate(${dd * 3 - 2}deg)`;
          opacity = d >= 4 ? 0 : 1 - d * 0.14;
        }
        return <Card key={k} img={img} style={{ transform, opacity, zIndex: 10 - d }} />;
      })}
    </div>
  );
}

export function Motion3D({ preset, images }: { preset: Preset; images: Img[] }) {
  switch (preset) {
    case "ring":
      return <Ring images={images} />;
    case "roll":
      return <Roll images={images} />;
    case "grid":
      return <Grid images={images} />;
    case "trail":
      return <Trail images={images} />;
    case "reveal":
      return <RevealStack images={images} />;
    default:
      return <Field images={images} count={14} duration={13} />;
  }
}

export function Lightbox({
  images,
  index,
  origin,
  onIndex,
  onClose,
}: {
  images: Img[];
  index: number | null;
  /** Where the picked thumbnail sits, so the image can grow out of it */
  origin?: DOMRect | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  // Which way the visitor is paging (0 while opening), so images slide the matching way
  const dir = useRef(0);
  const prevIndex = useRef<number | null>(null);
  if (index !== prevIndex.current) {
    if (prevIndex.current === null || index === null) dir.current = 0;
    else dir.current = index > prevIndex.current ? 1 : -1;
    if (prevIndex.current !== null && index !== null && Math.abs(index - prevIndex.current) > 1) dir.current *= -1;
    prevIndex.current = index;
  }
  const from = (() => {
    if (dir.current !== 0) return { opacity: 0, x: dir.current * 60, scale: 0.98, filter: "blur(8px)" };
    if (!origin || typeof document === "undefined") return { opacity: 0, scale: 0.96 };
    // The lightbox fills the page area under the header, so measure from its centre
    const area = document.querySelector(".site-main")?.getBoundingClientRect();
    if (!area) return { opacity: 0, scale: 0.96 };
    return {
      opacity: 0,
      x: origin.left + origin.width / 2 - (area.left + area.width / 2),
      y: origin.top + origin.height / 2 - (area.top + area.height / 2),
      scale: 0.35,
    };
  })();

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % images.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, images.length, onIndex, onClose]);

  return (
    <AnimatePresence>
      {index !== null && images[index] && (
        <motion.div
          className="sp-lb"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
          onClick={onClose}
        >
          <motion.img
            key={images[index].src}
            src={images[index].src}
            className={images[index].cutout ? "is-cutout" : ""}
            alt=""
            initial={from}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: dir.current === 0 ? 0.55 : 0.4, ease }}
            onClick={(e) => e.stopPropagation()}
          />
          <button className="sp-lb__btn" style={{ top: 14, right: 14 }} onClick={onClose} aria-label="Close">
            <span className="i-ph:x-bold" />
          </button>
          {images.length > 1 && (
            <>
              <button
                className="sp-lb__btn"
                style={{ left: 16, top: "50%", marginTop: -21 }}
                aria-label="Previous"
                onClick={(e) => {
                  e.stopPropagation();
                  onIndex((index - 1 + images.length) % images.length);
                }}
              >
                <span className="i-ph:arrow-left-bold" />
              </button>
              <button
                className="sp-lb__btn"
                style={{ right: 16, top: "50%", marginTop: -21 }}
                aria-label="Next"
                onClick={(e) => {
                  e.stopPropagation();
                  onIndex((index + 1) % images.length);
                }}
              >
                <span className="i-ph:arrow-right-bold" />
              </button>
            </>
          )}
          <div className="sp-lb__count">
            {index + 1} / {images.length}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
