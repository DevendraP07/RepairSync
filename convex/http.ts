import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./auth";

const http = httpRouter();

// The Next.js route handler (/api/auth/[...all]/route.ts) proxies
// auth requests to this Convex HTTP endpoint with proper forwarded headers.
// cors: true not needed since Next.js handles the cross-origin part.
authComponent.registerRoutes(http, createAuth);

export default http;