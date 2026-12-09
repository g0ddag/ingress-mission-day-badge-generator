// Minimal Bun server for self-hosting the built app (`bun run serve`).
// Cloudflare Workers does not need this: it serves dist/ as static assets (wrangler.toml).
import { join, normalize } from "node:path";

const root = join(import.meta.dir, "dist");
const port = Number(process.env.PORT ?? 3000);
const security = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; worker-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const server = Bun.serve({
  port,
  async fetch(req) {
    const { pathname } = new URL(req.url);
    let rel: string;
    try {
      rel = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, "");
    } catch {
      return new Response("Bad request", { status: 400 });
    }
    const path = join(root, rel || "index.html");
    if (!path.startsWith(root)) return new Response("Not found", { status: 404 });

    const file = Bun.file(path);
    if (rel && (await file.exists())) {
      const immutable = rel.startsWith("assets/");
      return new Response(file, {
        headers: {
          "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "public, max-age=300",
          ...security,
        },
      });
    }
    // SPA fallback
    return new Response(Bun.file(join(root, "index.html")), {
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", ...security },
    });
  },
});

console.log(`Ingress Mission Day Badge Generator on http://localhost:${server.port}`);
