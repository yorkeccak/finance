/**
 * File types reports use. The proxy serves only these, from the app's own
 * origin. Markup such as HTML and SVG is left out because it can run scripts.
 */
const EXTENSION_BY_TYPE: Record<string, string> = {
  "application/pdf": "pdf",
  "text/csv": "csv",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
};

const TYPE_BY_EXTENSION = Object.fromEntries(
  Object.entries(EXTENSION_BY_TYPE).map(([type, extension]) => [extension, type]),
);

/** Storage sometimes reports one of these instead of the real type. */
const GENERIC_TYPES = new Set(["", "application/octet-stream", "binary/octet-stream", "text/plain"]);

/**
 * Response headers for a report file, or null if the type is not allowed. A file
 * with a generic type and no known extension is sent as a plain download.
 */
export function assetHeaders(upstreamType: string | null, pathname: string): Headers | null {
  const reported = (upstreamType ?? "").split(";")[0].trim().toLowerCase();
  const extension = pathname.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  const type = GENERIC_TYPES.has(reported)
    ? (TYPE_BY_EXTENSION[extension] ?? "application/octet-stream")
    : reported;
  const isDownloadOnly = type === "application/octet-stream";
  if (!isDownloadOnly && !Object.hasOwn(EXTENSION_BY_TYPE, type)) return null;

  // PDFs stay inline because the report viewer shows them in a frame.
  const inline = type.startsWith("image/") || type === "application/pdf";
  return new Headers({
    "Content-Type": type === "text/csv" ? "text/csv; charset=utf-8" : type,
    "Content-Disposition": inline
      ? "inline"
      : `attachment; filename="report.${EXTENSION_BY_TYPE[type] ?? "bin"}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, max-age=300",
  });
}

const isValyuHost = (host: string) => host === "valyu.ai" || host.endsWith(".valyu.ai");
const isS3Host = (host: string) =>
  /^(?:[a-z0-9.-]+\.)?s3(?:[.-][a-z0-9-]+)*\.amazonaws\.com$/.test(host);

/** Parses a file URL. Redirects may also lead to S3, where Valyu stores files. */
export function parseAssetUrl(raw: string, { redirect = false } = {}): URL | null {
  if (!URL.canParse(raw)) return null;
  const url = new URL(raw);
  if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  return isValyuHost(host) || (redirect && isS3Host(host)) ? url : null;
}
