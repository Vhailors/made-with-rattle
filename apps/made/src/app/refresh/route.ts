import { revalidatePath } from "next/cache";

import { mayRefresh } from "@rattle/catalogue/refresh";

// Pages stay cached until a deploy or this request, which `pnpm db:seed --refresh` sends.
export function POST(request: Request) {
  if (!mayRefresh(request)) return new Response("This site reads another database\n", { status: 401 });

  revalidatePath("/", "layout");

  return new Response("Every page will be read again\n");
}
