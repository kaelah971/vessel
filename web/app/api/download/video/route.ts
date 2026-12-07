import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const which = new URL(request.url).searchParams.get("file");
  const short = which === "90" || which === "90s";
  const fileName = short ? "vessel-demo.mp4" : "vessel-demo-3min.mp4";
  const downloadName = short ? "vessel-demo-90s.mp4" : "vessel-demo-3min.mp4";
  const filePath = path.join(process.cwd(), "public", "video", fileName);
  try {
    const data = await readFile(filePath);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Content-Length": String(data.length),
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch {
    return new Response("Video not found", { status: 404 });
  }
}
