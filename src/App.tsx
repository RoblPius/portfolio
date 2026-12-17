import { useLayoutEffect, useRef, useState } from "react";
import { useRoute } from "~/router";
import type { Page } from "~/router";
import Intro from "~/pages/Intro";
import Work from "~/pages/Work";
import SayHi from "~/pages/SayHi";

const NAV: { page: Page; label: string; href: string }[] = [
  { page: "intro", label: "Intro", href: "#/" },
  { page: "work", label: "Work", href: "#/work" },
  { page: "say-hi", label: "Say hi", href: "#/say-hi" },
];

/** Tabs with one dark pill that glides to whichever page is open. */
function Nav({ page }: { page: Page }) {
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const el = links.current[page];
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [page]);

  return (
    <nav className="site-nav" aria-label="Main">
      {pill && (
        <span
          className="site-nav__pill"
          aria-hidden
          style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
        />
      )}
      {NAV.map((item) => (
        <a
          key={item.page}
          ref={(el) => {
            links.current[item.page] = el;
          }}
          href={item.href}
          className={page === item.page ? "is-active" : ""}
          aria-current={page === item.page ? "page" : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export default function App() {
  const route = useRoute();

  return (
    <>
      <header className="site-header">
        <Nav page={route.page} />
      </header>

      <main className="site-main">
        <div key={route.page} className="site-page">
          {route.page === "intro" && <Intro />}
          {route.page === "work" && <Work projectId={route.project} />}
          {route.page === "say-hi" && <SayHi />}
        </div>
      </main>
    </>
  );
}
