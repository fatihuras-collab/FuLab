import http from "node:http";
import { timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT || 3080);
const GATEWAY_TOKEN = process.env.FULAB_GATEWAY_TOKEN || "";
const ALLOWED_ORIGIN = process.env.FULAB_ALLOWED_ORIGIN || "";
const CRAWLSEO_BASE_URL = (process.env.CRAWLSEO_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const CRAWLSEO_API_KEY = process.env.CRAWLSEO_API_KEY || "";
const SEOVERSE_BASE_URL = (process.env.SEOVERSE_BASE_URL || "http://localhost:3001").replace(/\/$/, "");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-store");

  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGIN && origin === ALLOWED_ORIGIN) {
    res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  if (url.pathname === "/health" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      status: "ok",
      service: "fulab-seo-gateway",
      engines: {
        crawlseo: Boolean(CRAWLSEO_BASE_URL && CRAWLSEO_API_KEY),
        seoverse: Boolean(SEOVERSE_BASE_URL)
      }
    }));
    return;
  }

  if (req.method !== "GET") {
    res.writeHead(405, { Allow: "GET, OPTIONS", "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Bu ağ geçidi ilk aşamada yalnızca GET isteklerini kabul eder." }));
    return;
  }

  if (!GATEWAY_TOKEN) {
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "FULAB_GATEWAY_TOKEN yapılandırılmamış." }));
    return;
  }

  const supplied = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!safeEqual(supplied, GATEWAY_TOKEN)) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Yetkisiz erişim." }));
    return;
  }

  if (url.pathname === "/api/seoverse/health") {
    await proxy(req, res, `${SEOVERSE_BASE_URL}/api/health`);
    return;
  }

  if (url.pathname.startsWith("/api/crawlseo/")) {
    if (!CRAWLSEO_API_KEY) {
      res.writeHead(503, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "CrawlSEO API anahtarı yapılandırılmamış." }));
      return;
    }

    const suffix = url.pathname.slice("/api/crawlseo".length);
    const target = `${CRAWLSEO_BASE_URL}/api/v1${suffix}${url.search}`;
    await proxy(req, res, target, { Authorization: `Bearer ${CRAWLSEO_API_KEY}` });
    return;
  }

  if (url.pathname.startsWith("/api/seoverse/")) {
    res.writeHead(501, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      error: "SEOVerse için doğrudan genel REST API henüz doğrulanmadı.",
      next: "Bu motorun sunucu işlevleri için güvenli bir adaptör geliştirilecek."
    }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Bulunamadı." }));
});

function safeEqual(a, b) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && aa.length > 0 && cryptoTimingSafeEqual(aa, bb);
}

function cryptoTimingSafeEqual(a, b) {
  // Avoid an extra dependency while using Node's constant-time comparison.
  return timingSafeEqual(a, b);
}

async function proxy(req, res, target, extraHeaders = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const upstream = await fetch(target, {
      method: "GET",
      headers: { Accept: "application/json", ...extraHeaders },
      signal: controller.signal
    });
    const body = await upstream.arrayBuffer();
    res.writeHead(upstream.status, {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
      "Cache-Control": "no-store"
    });
    res.end(Buffer.from(body));
  } catch (error) {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      error: "SEO motoruna ulaşılamadı.",
      detail: error?.name === "AbortError" ? "Zaman aşımı." : "Bağlantı hatası."
    }));
  } finally {
    clearTimeout(timeout);
  }
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`FuLab SEO Gateway listening on port ${PORT}`);
});
