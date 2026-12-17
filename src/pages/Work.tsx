import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects } from "~/configs/portfolio";
import type { Preset, Project } from "~/configs/portfolio";
import { Lightbox, Motion3D, ease } from "~/components/Motion";
import { Lines, LoadImg, useMagnetic } from "~/components/Craft";
import { go } from "~/router";

const PRESET_LABEL: Record<Preset, string> = {
  ring: "Ring",
  roll: "Roll",
  grid: "Grid",
  field: "Field",
  trail: "Trail, move your cursor",
  reveal: "Reveal",
};

function ProjectView({ project }: { project: Project | null }) {
  const [lb, setLb] = useState<number | null>(null);
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setLb(null);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [project]);

  const next = project ? projects[(projects.indexOf(project) + 1) % projects.length] : null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          ref={scrollRef}
          className="sp-proj"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="sp-proj__bar">
            <button className="sp-pill sp-pill--line" onClick={() => go("work")}>
              ← All work
            </button>
            <span className="sp-eyebrow sp-meta">
              <span>{project.category}</span>
              <span>{project.year}</span>
            </span>
          </div>
          <div className="sp-proj__head">
            <div>
              <h2 key={project.id} className="sp-display sp-proj__title">
                <Lines lines={[project.title]} delay={0.25} />
              </h2>
              <dl className="sp-proj__facts">
                <dt>Role</dt>
                <dd>{project.role}</dd>
                <dt>Tools</dt>
                <dd>{project.tools.join(", ")}</dd>
                <dt>Pieces</dt>
                <dd>{project.images.length}</dd>
              </dl>
            </div>
            <p className="sp-proj__desc">{project.description}</p>
          </div>
          <div className="sp-masonry">
            {project.images.map((img, i) => (
              <button
                key={img.src}
                className={img.cutout ? "is-cutout" : ""}
                aria-label={`Open image ${i + 1} of ${project.images.length}`}
                onClick={(e) => {
                  setOrigin(e.currentTarget.getBoundingClientRect());
                  setLb(i);
                }}
              >
                <LoadImg src={img.thumb} alt="" loading="lazy" style={{ aspectRatio: `${img.w} / ${img.h}` }} />
              </button>
            ))}
          </div>
          <div className="sp-next">
            <button className="sp-pill sp-pill--line" onClick={() => go("say-hi")}>
              Start a project
            </button>
            {next && (
              <button className="sp-pill sp-pill--dark" onClick={() => go(`work/${next.id}`)}>
                Next: {next.title} <span className="sp-arrow" aria-hidden>→</span>
              </button>
            )}
          </div>
          <Lightbox images={project.images} index={lb} origin={origin} onIndex={setLb} onClose={() => setLb(null)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Work({ projectId }: { projectId?: string }) {
  const open = projects.find((p) => p.id === projectId) ?? null;
  const [active, setActive] = useState(() => Math.max(0, projects.findIndex((p) => p.id === projectId)));
  const [hovering, setHovering] = useState(false);
  // Once someone touches or scrolls the page, stop changing the preview under them
  const [engaged, setEngaged] = useState(false);

  // Keep the preview on the project that was last opened
  useEffect(() => {
    const i = projects.findIndex((p) => p.id === projectId);
    if (i >= 0) setActive(i);
  }, [projectId]);

  // Cycle through projects on its own until someone points at the list
  useEffect(() => {
    if (hovering || engaged || open) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % projects.length), 7000);
    return () => window.clearInterval(id);
  }, [hovering, engaged, open]);

  const p = projects[active];
  const openBtn = useMagnetic<HTMLButtonElement>();

  return (
    <div
      className="sp sp-work"
      onTouchStart={() => setEngaged(true)}
      onScroll={(e) => e.currentTarget.scrollTop > 0 && setEngaged(true)}
    >
      <div className="sp-work__layout">
        <div className="sp-work__list" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
          <span className="sp-eyebrow">Selected work — {projects.length} projects</span>
          <ul>
            {projects.map((proj, i) => (
              <li key={proj.id}>
                <button
                  className={`sp-work__item${i === active ? " is-active" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => go(`work/${proj.id}`)}
                >
                  <span className="sp-work__arrow">→</span>
                  {proj.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="sp-work__stage">
          <div key={p.id} className="sp-work__scene sp-enter-scene">
            <Motion3D preset={p.preset} images={p.images} />
          </div>
          <span className="sp-work__hint">{PRESET_LABEL[p.preset]}</span>
          <div className="sp-work__meta">
            <div>
              <div className="sp-work__tag">
                <span>{p.category}</span>
                <span>{p.year}</span>
                <span>{p.images.length} pieces</span>
              </div>
              <p className="sp-small">{p.description}</p>
            </div>
            <button ref={openBtn} className="sp-pill sp-pill--dark sp-magnet" onClick={() => go(`work/${p.id}`)}>
              Open project <span className="sp-arrow" aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>

      <ProjectView project={open} />
    </div>
  );
}
