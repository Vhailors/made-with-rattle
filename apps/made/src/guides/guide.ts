import type { ReactNode } from "react";

/** Upstream files are linked at the commit they were read at, so a cited line stays the line it was. */
const COMMIT = "3237c1496bb7566637d2bacf51c67d8c984d4e56";

export const upstreamFile = (path: string) => `https://github.com/anthropics/rattle/blob/${COMMIT}/${path}`;

export type GuideSection = {
  id: string;
  /** Asked the way a person would ask it; the first sentence below it answers. */
  heading: string;
  body: ReactNode;
};

export type Guide = {
  slug: string;
  /** The short name in lists and the breadcrumb. */
  name: string;
  /** The page's h1. */
  heading: string;
  /** The title element, 60 characters at most. */
  title: string;
  /** 70 to 160 characters. */
  description: string;
  lede: ReactNode;
  sections: readonly GuideSection[];
  /** What the page was written from. Every statement about a language comes from one of these. */
  sources: readonly { label: string; url: string }[];
  /** The day every statement was last read against its source. Change it only after doing that again. */
  checked: string;
  /** Editorial update after the last full source review. */
  modified?: string;
  /** The day it came out, when that was after the first guides. */
  published?: string;
};
