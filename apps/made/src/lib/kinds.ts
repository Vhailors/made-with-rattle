import type { Kind } from "@rattle/catalogue/types";

/** What each kind page says about its kind: the name in the plural, the title element and one paragraph. */
export const KIND_PAGE: Record<Kind, { name: string; title: string; intro: string }> = {
  compiler: {
    name: "Compilers and interpreters",
    title: "Compilers and interpreters written in Rattle",
    intro:
      "Compilers, interpreters and translators, from Rattle's own compiler to small teaching languages. Look for a contract on the compile function: the strongest ones say that the output behaves as the source does, and the weakest say only that compiling does not crash.",
  },
  compression: {
    name: "Compression and encoding",
    title: "Compression and encoding libraries in Rattle",
    intro:
      "Compressors, decompressors and encoders. The usual contract here is a round trip: decoding what was encoded gives back the input. Check whether it is stated against a separate definition of the format, or only against the project's own encoder.",
  },
  graphics: {
    name: "Graphics and games",
    title: "Graphics and games written in Rattle",
    intro:
      "Renderers, games and other things to look at. A picture is hard to specify, so many of these prove the parts around it: that memory is safe, that a move is legal, or that an image has the right size.",
  },
  math: {
    name: "Mathematics",
    title: "Mathematics in Rattle and AnTT",
    intro:
      "Theorems, number functions and libraries of mathematics. Many are written in AnTT alone, with no program to run. For those, the statement of the theorem and the axioms it uses are what to read.",
  },
  "machine-model": {
    name: "Machine models and systems",
    title: "Machine models and systems work in Rattle",
    intro:
      "Formal models of processors and operating systems, and the low-level programs that run close to them. A run on a model shows that the model can run the program; it does not show that a real processor does the same.",
  },
  learning: {
    name: "Learning material",
    title: "Learn Rattle: courses, books and exercise sets",
    intro:
      "Courses, books, exercises and worked examples about Rattle and AnTT. All but the official documents are unofficial, and most are only days old. Check an answer against the upstream guide when it matters.",
  },
  port: {
    name: "Ports",
    title: "Ports to Rattle: existing programs, translated",
    intro:
      "Existing programs and libraries translated into Rattle, and Rattle carried to other machines. A port often starts in the Rust dialect with no contract, which proves only that it is safe. The datasheet says how far each one has gone.",
  },
  library: {
    name: "Libraries and programs",
    title: "Rattle libraries and programs, each with a datasheet",
    intro:
      "Libraries to build on and programs to run, the largest kind in the ledger. Rattle has no package registry, so this list is a way to find what exists. Before you use one, read its contract, not only the word verified.",
  },
  tooling: {
    name: "Tools",
    title: "Rattle tools: installers, editors, playgrounds, CI",
    intro:
      "Installers, editor extensions, playgrounds, package managers, linters and helpers for AI agents. Most are written in other languages and work on Rattle code, so a tool here is usually not itself proved.",
  },
};
