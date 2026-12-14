import { useEffect, useState } from "react";

/**
 * Tiny hash router, so the site works on any static host without server rules.
 *   #/            → Intro
 *   #/work        → Work
 *   #/work/<id>   → a project page
 *   #/say-hi      → Say hi
 */
export type Page = "intro" | "work" | "say-hi";
export type Route = { page: Page; project?: string };

export function parseHash(hash: string): Route {
  const [first, second] = hash.replace(/^#\/?/, "").split("/");
  if (first === "work") return { page: "work", project: second || undefined };
  if (first === "say-hi" || first === "connect") return { page: "say-hi" };
  return { page: "intro" };
}

export function go(path: string) {
  window.location.hash = path ? `/${path}` : "/";
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
