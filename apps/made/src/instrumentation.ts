import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, request) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !(error instanceof Error)) return;

  const { reportServerError } = await import("@rattle/catalogue/server-errors");

  await reportServerError("madewithrattle.com", error, request.path);
};
