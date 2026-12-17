import { useState } from "react";
import type { FormEvent } from "react";
import { profile, services } from "~/configs/profile";
import { allImages } from "~/configs/portfolio";
import { Field, fill } from "~/components/Motion";
import { BlurSwap, DrawCheck, Lines, useMagnetic, useToast } from "~/components/Craft";
import { go } from "~/router";

const heroImages = fill(
  allImages.filter((img) => !img.cutout),
  18
);

type FieldName = "name" | "email" | "details";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function check(form: FormData): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  if (!String(form.get("name")).trim()) errors.name = "Add your name";
  if (!EMAIL.test(String(form.get("email")).trim())) errors.email = "Enter a valid email";
  if (!String(form.get("details")).trim()) errors.details = "Tell me a little about it";
  return errors;
}

export default function SayHi() {
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [sent, setSent] = useState(false);
  const [toast, showToast] = useToast();
  const mailBtn = useMagnetic<HTMLAnchorElement>();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      showToast("Email copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  // Opens the visitor's own mail app with the note filled in
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Shake each field that needs fixing; every swing is smaller than the last
      for (const name of Object.keys(found)) {
        const el = (formEl.elements.namedItem(name) as HTMLElement | null)?.closest("label");
        el?.animate(
          [0, -9, 8, -6, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
          { duration: 420, easing: "ease-out" }
        );
      }
      (formEl.elements.namedItem(Object.keys(found)[0]) as HTMLElement | null)?.focus();
      return;
    }
    const name = String(form.get("name")).trim();
    const email = String(form.get("email")).trim();
    const details = String(form.get("details")).trim();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${details}\n\n${name} (${email})`);
    setSent(true);
    window.setTimeout(() => setSent(false), 3200);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  // Clear a field's error as soon as it is being fixed
  const clearError = (name: FieldName) => errors[name] && setErrors((e) => ({ ...e, [name]: undefined }));

  const field = (name: FieldName, input: JSX.Element) => (
    <label className={`sp-field${errors[name] ? " is-invalid" : ""}`}>
      {input}
      <span className="sp-field__error" aria-live="polite">
        {errors[name] ?? ""}
      </span>
    </label>
  );

  return (
    <div className="sp">
      <section className="sp-connect__hero">
        <Field images={heroImages} count={18} duration={15} clear={30} />
        <div className="sp-intro__fade" />
        <div className="sp-connect__center">
          <h2 className="sp-display sp-connect__title">
            <Lines
              lines={[
                "Got a brief?",
                <>
                  Let's make it <span className="sp-paren">(</span>move<span className="sp-paren">)</span>
                </>,
              ]}
            />
          </h2>
          <p className="sp-small sp-fade-in" style={{ marginTop: 14, fontSize: 13 }}>
            Hiring, collaborating, or sitting on a half-formed idea? Replies usually land within a day or two.
          </p>
          <div className="sp-connect__ctas sp-fade-in">
            <a ref={mailBtn} className="sp-pill sp-pill--dark sp-magnet" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <button
              className={`sp-pill sp-pill--line${copied ? " is-confirmed" : ""}`}
              onClick={copyEmail}
            >
              <span className="sp-icon-swap" aria-hidden>
                <span className={copied ? "i-ph:copy is-hidden" : "i-ph:copy"} />
                <span className={copied ? "i-ph:check-bold" : "i-ph:check-bold is-hidden"} />
              </span>
              <BlurSwap value={copied ? "Copied" : "Copy email"} />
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
          <form onSubmit={submit} noValidate>
            {field(
              "name",
              <input name="name" autoComplete="name" placeholder="Your name" onInput={() => clearError("name")} />
            )}
            {field(
              "email",
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                onInput={() => clearError("email")}
              />
            )}
            {field(
              "details",
              <textarea
                name="details"
                rows={2}
                placeholder="Role, project or question"
                onInput={() => clearError("details")}
              />
            )}
            <button className="sp-pill sp-pill--light" type="submit" style={{ marginTop: 6 }}>
              {sent && <DrawCheck />}
              <BlurSwap value={sent ? "Opening your mail app" : "Send message"} />
            </button>
          </form>
        </div>
        <div>
          <span className="sp-foot__label">Elsewhere</span>
          <ul>
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label} <span className="sp-ext">↗</span>
                </a>
              </li>
            ))}
            <li>
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                Résumé (PDF) <span className="sp-ext">↗</span>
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
              <button onClick={() => go("work")}>See the work</button>
            </li>
          </ul>
        </div>
        <div className="sp-foot__base">
          <span>
            {profile.studio}, {profile.location}
          </span>
          <span>Designed to move © {new Date().getFullYear()}</span>
        </div>
      </footer>
      {toast}
    </div>
  );
}
