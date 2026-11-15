const ROUTES = {
  "/health": ["GET"],
  "/books": ["GET", "POST"],
  "/export": ["GET"],
};

export function matchRoute(method, path) {
  const allowed = ROUTES[path];
  if (!allowed) return { status: 404 };
  if (!allowed.includes(method)) return { status: 405 };
  return { status: 200, route: `${method} ${path}` };
}
