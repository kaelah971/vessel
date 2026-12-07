import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "vessel-brand-kit.zip",
  "README.txt",
  "vessel-mark.svg",
  "vessel-mark-512.png",
  "vessel-mark-1024.png",
  "vessel-mark-2048.png",
  "vessel-wordmark-white.svg",
  "vessel-wordmark-dark.svg",
  "vessel-wordmark-white-1600.png",
  "vessel-wordmark-dark-1600.png",
  "vessel-lockup-white.svg",
  "vessel-lockup-dark.svg",
  "vessel-lockup-white-2400.png",
  "vessel-lockup-dark-2400.png",
  "vessel-app-icon-dark-1024.png",
  "vessel-app-icon-lime-1024.png",
  "vessel-brand-sheet.png",
]);

const TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".zip": "application/zip",
  ".txt": "text/plain; charset=utf-8",
};

export async function GET(request: Request) {
  const requested = new URL(request.url).searchParams.get("file") || "vessel-brand-kit.zip";
  const file = path.basename(requested);
  if (!ALLOWED.has(file)) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", "brand", file);
  try {
    const data = await readFile(filePath);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${file}"`,
        "Content-Length": String(data.length),
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
