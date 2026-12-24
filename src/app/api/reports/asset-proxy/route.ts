import { assetHeaders, parseAssetUrl } from "@/lib/asset-files";

/**
 * Same-origin streaming proxy for DeepResearch assets (deliverable files and
 * report PDFs). The Valyu API serves these as token-bearing URLs that send
 * `X-Frame-Options: DENY` and lack CORS headers, so they can't be iframed or
 * fetched cross-origin directly. This route streams the bytes same-origin so
 * the browser can render a PDF in an <iframe> and the CSV viewer can fetch it.
 *
 * Only proxies hosts under valyu.ai (and their S3 redirects), and only the file
 * types reports use. Every redirect is checked before it is followed.
 */

const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 55_000;

async function followWithAllowlist(initial: URL, signal: AbortSignal): Promise<Response> {
  let current = initial;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(current.toString(), { redirect: "manual", signal, headers: { Accept: "*/*" } });
    if (res.status < 300 || res.status >= 400) return res;
    const location = res.headers.get("location");
    if (!location) return res;
    const next = parseAssetUrl(new URL(location, current).toString(), { redirect: true });
    if (!next) throw new Error("redirect-disallowed");
    current = next;
  }
  throw new Error("too-many-redirects");
}

export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) return new Response(JSON.stringify({ error: "Missing url" }), { status: 400 });

  const target = parseAssetUrl(url);
  if (!target) return new Response(JSON.stringify({ error: "Disallowed url" }), { status: 400 });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const upstream = await followWithAllowlist(target, controller.signal);
    if (!upstream.ok || !upstream.body) {
      return new Response(JSON.stringify({ error: `Upstream ${upstream.status}` }), {
        status: upstream.status === 404 ? 404 : 502,
      });
    }
    const headers = assetHeaders(upstream.headers.get("content-type"), target.pathname);
    if (!headers) {
      await upstream.body.cancel();
      return new Response(JSON.stringify({ error: "Unsupported file type" }), { status: 415 });
    }
    const len = upstream.headers.get("content-length");
    // fetch has already decompressed the body, so a compressed length would be wrong
    if (len && !upstream.headers.get("content-encoding")) headers.set("Content-Length", len);
    return new Response(upstream.body, { status: 200, headers });
  } catch (e) {
    let msg = "unknown";
    if (e instanceof Error) msg = e.name === "AbortError" ? "timeout" : e.message;
    return new Response(JSON.stringify({ error: msg }), { status: msg === "timeout" ? 504 : 502 });
  } finally {
    clearTimeout(timeout);
  }
}
