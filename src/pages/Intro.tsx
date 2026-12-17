import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { profile } from "~/configs/profile";
import { projects, allImages } from "~/configs/portfolio";
import { Field, ease, fill } from "~/components/Motion";
import { BlurSwap, Lines, RollNumber, useMagnetic } from "~/components/Craft";
import { go } from "~/router";

function RotatingWord({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 2600);
    return () => window.clearInterval(id);
  }, [words.length]);
  return <BlurSwap value={words[index]} />;
}

// One strong image from each project, then the rest, so the field shows range
const heroImages = (() => {
  const covers = projects.map((p) => p.cover);
  const rest = allImages.filter((img) => !covers.includes(img) && !img.cutout);
  return [...covers, ...fill(rest, 16)];
})();

const pieces = projects.reduce((n, p) => n + p.images.length, 0);

// Supporting blocks sharpen in place; only the headlines rise
const appear = (delay: number) => ({
  initial: { opacity: 0, filter: "blur(6px)" },
  animate: { opacity: 1, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease },
});

export default function Intro() {
  const workBtn = useMagnetic<HTMLButtonElement>();

  return (
    <div className="sp">
      <section className="sp-intro">
        <Field images={heroImages} count={30} duration={18} />
        <div className="sp-intro__fade" />

        <div className="sp-intro__top">
          <div>
            <h1 className="sp-display sp-intro__name">
              <Lines lines={["Hi, I'm", profile.name]} delay={0.05} />
            </h1>
            <motion.div className="sp-status" {...appear(0.45)}>
              <span className="sp-dot" /> {profile.availability}
            </motion.div>
          </div>
          <div className="sp-intro__right">
            <p className="sp-display">
              <Lines
                delay={0.2}
                lines={[
                  "Designing",
                  <>
                    <span className="sp-paren">(</span>
                    <RotatingWord words={profile.rotatingWords} />
                    <span className="sp-paren">)</span>
                  </>,
                ]}
              />
            </p>
          </div>
        </div>

        <div className="sp-intro__bottom">
          <motion.div className="sp-intro__copy" {...appear(0.5)}>
            <p className="sp-small" style={{ margin: 0 }}>
              {profile.role} and founder of {profile.studio}. {profile.intro}
            </p>
            <div className="sp-intro__stats">
              <div>
                <b>
                  <RollNumber value={projects.length} delay={0.7} />
                </b>
                <span className="sp-eyebrow">projects</span>
              </div>
              <div>
                <b>
                  <RollNumber value={pieces} delay={0.8} />
                </b>
                <span className="sp-eyebrow">pieces</span>
              </div>
              <div>
                <b>
                  <RollNumber value={profile.specialisms.length} delay={0.9} />
                </b>
                <span className="sp-eyebrow">disciplines</span>
              </div>
            </div>
          </motion.div>
          <motion.div className="sp-intro__ctas" {...appear(0.6)}>
            <button ref={workBtn} className="sp-pill sp-pill--dark sp-magnet" onClick={() => go("work")}>
              See the work <span className="sp-arrow" aria-hidden>→</span>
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
