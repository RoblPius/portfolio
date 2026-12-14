import { useState } from "react";
import type { FormEvent } from "react";
import { motion } from "framer-motion";
import { profile, services } from "~/configs/profile";
import { allImages } from "~/configs/portfolio";
import { Field, ease, fill } from "~/components/Motion";
import { go } from "~/router";

const heroImages = fill(
  allImages.filter((img) => !img.cutout),
  18
);

export default function SayHi() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  // Opens the visitor's own mail app with the note filled in
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name"));
    const email = String(form.get("email"));
    const details = String(form.get("details"));
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${details}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="sp">
      <section className="sp-connect__hero">
        <Field images={heroImages} count={18} duration={15} clear={30} />
        <div className="sp-intro__fade" />
        <div className="sp-connect__center">
          <motion.h2
            className="sp-display sp-connect__title"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease }}
          >
            Got a brief?
            <br />
            Let's make it <span className="sp-paren">(</span>move<span className="sp-paren">)</span>
          </motion.h2>
          <p className="sp-small" style={{ marginTop: 14, fontSize: 13 }}>
            Hiring, collaborating, or sitting on a half-formed idea? Replies usually land within a day or two.
          </p>
          <div className="sp-connect__ctas">
            <a className="sp-pill sp-pill--dark" href={`mailto:${profile.email}`}>
              {profile.email} <span className="sp-arrow">→</span>
            </a>
            <button className="sp-pill sp-pill--line" onClick={copyEmail}>
              <span className={copied ? "i-ph:check-bold" : "i-ph:copy"} />
              {copied ? "Copied" : "Copy email"}
            </button>
          </div>
        </div>
      </section>

      <footer className="sp-foot">
        <div>
          <h3>
            Leave a note.
            <br />
            It goes straight to {profile.name}.
          </h3>
          <form onSubmit={submit}>
            <label className="sp-field">
              <input name="name" required autoComplete="name" placeholder="Your name" />
            </label>
            <label className="sp-field">
              <input name="email" type="email" required autoComplete="email" placeholder="Email" />
            </label>
            <label className="sp-field">
              <textarea name="details" required rows={2} placeholder="Role, project or question" />
            </label>
            <button className="sp-pill sp-pill--light" type="submit" style={{ marginTop: 6 }}>
              Send message <span className="sp-arrow">→</span>
            </button>
          </form>
        </div>
        <div>
          <span className="sp-foot__label">Elsewhere</span>
          <ul>
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                Résumé (PDF) ↗
              </a>
            </li>
          </ul>
        </div>
        <div>
          <span className="sp-foot__label">What {profile.name} does</span>
          <ul>
            {services.map((s) => (
              <li key={s.title}>{s.title}</li>
            ))}
            <li>
              <button onClick={() => go("work")}>See the work →</button>
            </li>
          </ul>
        </div>
        <div className="sp-foot__base">
          <span>
            {profile.studio} · {profile.location}
          </span>
          <span>Designed to move © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
