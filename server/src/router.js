import { sendError } from "./utils.js";

function splitPath(pathname) {
  return pathname.split("/").filter(Boolean);
}

function matchSegments(routeSegments, pathSegments) {
  if (routeSegments.length !== pathSegments.length) return null;
  const params = {};
  for (let i = 0; i < routeSegments.length; i += 1) {
    const routeSeg = routeSegments[i];
    const pathSeg = pathSegments[i];
    if (routeSeg.startsWith(":")) {
      params[routeSeg.slice(1)] = decodeURIComponent(pathSeg);
      continue;
    }
    if (routeSeg !== pathSeg) return null;
  }
  return params;
}

export class Router {
  constructor() {
    this.routes = [];
  }

  register(method, pathPattern, handler) {
    this.routes.push({
      method: method.toUpperCase(),
      pathPattern,
      segments: splitPath(pathPattern),
      handler
    });
  }

  async handle(req, res, pathname, query) {
    const reqMethod = req.method.toUpperCase();
    const pathSegments = splitPath(pathname);

    for (const route of this.routes) {
      if (route.method !== reqMethod) continue;
      const params = matchSegments(route.segments, pathSegments);
      if (!params) continue;

      try {
        await route.handler({ req, res, params, query });
      } catch (error) {
        sendError(res, 500, "伺服器發生未預期錯誤", {
          message: error?.message ?? "unknown_error"
        });
      }
      return true;
    }
    return false;
  }
}
