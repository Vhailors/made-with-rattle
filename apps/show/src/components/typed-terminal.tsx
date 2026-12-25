"use client";

import { useEffect, useRef, useState } from "react";

import type { TerminalLine } from "@/lib/exhibit";

/**
 * Sets a README transcript on the wall and types it once, when the exhibit
 * first comes into view. The full text is in the markup from the start, so it
 * reads without script, and a reduced-motion setting shows it whole at once.
 * The block keeps its full height while typing so nothing below it moves.
 */
export function TypedTerminal({ lines }: { lines: TerminalLine[] }) {
  const ref = useRef<HTMLPreElement>(null);
  const text = lines.map((line) => line.command + (line.note ? `  # ${line.note}` : "")).join("\n");
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const node = ref.current;

    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    setShown(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        let count = 0;
        const perTick = Math.max(1, Math.round(text.length / 90));
        timer = window.setInterval(() => {
          count += perTick;
          setShown(Math.min(count, text.length));

          if (count >= text.length) window.clearInterval(timer);
        }, 22);
      },
      { threshold: 0.4 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [text]);

  const typed = typedLines(lines, shown ?? text.length);

  return (
    <pre ref={ref} className="term" role="img" aria-label={text} style={{ minHeight: `${lines.length * 1.7}em` }}>
      <code aria-hidden="true">
        {typed.map((line, index) => (
          <span key={index}>
            {index ? "\n" : null}
            {line.command}
            {line.note ? <span className="term__note">{line.note}</span> : null}
          </span>
        ))}
      </code>
    </pre>
  );
}

/** The first `count` characters of the transcript, line by line, split into command and comment. */
function typedLines(lines: TerminalLine[], count: number) {
  return lines.reduce<{ left: number; out: TerminalLine[] }>(
    ({ left, out }, line) => {
      const full = line.command + (line.note ? `  # ${line.note}` : "");
      const take = Math.max(0, Math.min(full.length, left));

      out.push({
        command: full.slice(0, Math.min(take, line.command.length)),
        note: take > line.command.length ? full.slice(line.command.length, take) : "",
      });

      return { left: left - full.length - 1, out };
    },
    { left: count, out: [] },
  ).out;
}
