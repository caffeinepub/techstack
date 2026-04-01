// Simple hash-based routing
export type Route =
  | { page: "boards" }
  | { page: "board"; id: string }
  | { page: "invite"; code: string }
  | { page: "team" };

export function parseRoute(): Route {
  const hash = window.location.hash.slice(1) || "/";
  if (hash.startsWith("/board/")) return { page: "board", id: hash.slice(7) };
  if (hash.startsWith("/invite/"))
    return { page: "invite", code: hash.slice(8) };
  if (hash === "/team") return { page: "team" };
  return { page: "boards" };
}

export function navigate(path: string) {
  window.location.hash = path;
}
