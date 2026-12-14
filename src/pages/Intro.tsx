import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { profile } from "~/configs/profile";
import { projects, allImages } from "~/configs/portfolio";
import { Field, ease, fill } from "~/components/Motion";
import { go } from "~/router";

function RotatingWord({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 2400);
    return () => window.clearInterval(id);
  }, [words.length]);
  return (
    <span className="sp-rotator">
      <span key={index} className="sp-enter-up">
        {words[index]}
      </span>
    </span>
  );
}

// One strong image from each project, then the rest, so the field shows range
const heroImages = (() => {
  const covers = projects.map((p) => p.cover);
  const rest = allImages.filter((img) => !covers.includes(img) && !img.cutout);
  return [...covers, ...fill(rest, 16)];
})();

const pieces = projects.reduce((n, p) => n + p.images.length, 0);

export default function Intro() {
  const appear = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <div className="sp">
      <section className="sp-intro">
        <Field images={heroImages} count={30} duration={18} />
        <div className="sp-intro__fade" />

        <div className="sp-intro__top">
          <div>
            <motion.h1 className="sp-display sp-intro__name" {...appear(0.05)}>
              Hi, I'm
              <br />
              {profile.name}
            </motion.h1>
            <motion.div className="sp-status" {...appear(0.25)}>
              <span className="sp-pulse" /> {profile.availability}
            </motion.div>
          </div>
          <motion.div className="sp-intro__right" {...appear(0.15)}>
            <p className="sp-display">
              Designing
              <br />
              <span className="sp-paren">(</span>
              <RotatingWord words={profile.rotatingWords} />
              <span className="sp-paren">)</span>
            </p>
          </motion.div>
        </div>

        <div className="sp-intro__bottom">
          <motion.div className="sp-intro__copy" {...appear(0.35)}>
            <p className="sp-small" style={{ margin: 0 }}>
              {profile.role} and founder of {profile.studio}. {profile.intro}
            </p>
            <div className="sp-intro__stats">
              <div>
                <b>{projects.length}</b>
                <span className="sp-eyebrow">projects</span>
              </div>
              <div>
                <b>{pieces}+</b>
                <span className="sp-eyebrow">pieces</span>
              </div>
              <div>
                <b>{profile.specialisms.length}</b>
                <span className="sp-eyebrow">disciplines</span>
              </div>
            </div>
          </motion.div>
          <motion.div className="sp-intro__ctas" {...appear(0.45)}>
            <button className="sp-pill sp-pill--dark" onClick={() => go("work")}>
              See the work <span className="sp-arrow">→</span>
            </button>
            <button className="sp-pill sp-pill--line" onClick={() => go("say-hi")}>
              Say hi
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
