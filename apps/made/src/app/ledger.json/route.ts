import { catalogue } from "@/lib/catalogue";
import { ledgerEntry } from "@/lib/ledger";

export const revalidate = false;

// The whole ledger, for the search on the home page. Search engines read the
// same entries as pages, so this copy stays out of their index.
export async function GET() {
  const { projects } = await catalogue();

  return Response.json(projects.map(ledgerEntry), { headers: { "X-Robots-Tag": "noindex" } });
}
