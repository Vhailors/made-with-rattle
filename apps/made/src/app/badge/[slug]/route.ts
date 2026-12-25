import { badgeSvg } from "@/lib/badge";
import { sheet, sheetParams } from "@/lib/catalogue";

export const revalidate = false;

export const generateStaticParams = sheetParams;

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = (await sheet(slug))?.entry;

  if (!entry) return new Response("Not found", { status: 404 });

  return new Response(badgeSvg(entry), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" },
  });
}
