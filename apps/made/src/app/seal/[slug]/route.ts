import { seal } from "@rattle/catalogue/seal";

import { sheet, sheetParams } from "@/lib/catalogue";
import { INK } from "@/lib/ink";

export const revalidate = false;

export const generateStaticParams = sheetParams;

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = (await sheet(slug))?.entry;

  if (!entry) return new Response("Not found", { status: 404 });
  const paths = seal(entry.slug, 0.7);
  const ink = INK[entry.group];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<path d="${paths.rings}" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width=".7"/>
<path d="${paths.band}" fill="none" stroke="${ink}" stroke-opacity=".42" stroke-width=".45"/>
<path d="${paths.rosette}" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width=".35"/>
</svg>`;

  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400, immutable" },
  });
}
