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

export default function App() {
  const route = useRoute();

  return (
    <>
      <header className="site-header">
        <nav className="site-nav" aria-label="Main">
          {NAV.map((item) => (
            <a
              key={item.page}
              href={item.href}
              className={route.page === item.page ? "is-active" : ""}
              aria-current={route.page === item.page ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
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
