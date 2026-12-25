"use client";

import { useEffect, useState } from "react";

type Item = { slug: string; order: number; title: string };

const editable = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * The exhibition index, held at the foot of the screen through the hang. It
 * marks the exhibit under the middle of the screen, lights that exhibit's wall
 * (data-lit), and moves one section at a time on the arrow keys, in exhibit order.
 */
export function ShowNav({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState<string>("opening");

  useEffect(() => {
    const ids = ["opening", ...items.map((item) => item.slug), "checklist", "questions", "also", "closing"];
    const sections = ids.flatMap((id) => document.getElementById(id) ?? []);

    // A zero-height band across the middle of the screen: one section crosses it
    // at a time, however tall the section is on a phone.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute("data-lit", entry.isIntersecting);

          if (entry.isIntersecting) setCurrent(entry.target.id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    for (const section of sections) observer.observe(section);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onKey = (event: KeyboardEvent) => {
      // The contact panel has the keyboard while it is open.
      if (document.querySelector("dialog[open]")) return;

      if (editable(event.target) || event.altKey || event.metaKey || event.ctrlKey) return;
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];

      if (!step) return;
      const middle = window.innerHeight / 2;

      const index = sections.findIndex((section) => {
        const box = section.getBoundingClientRect();

        return box.top <= middle && box.bottom > middle;
      });

      const next = sections[Math.min(sections.length - 1, Math.max(0, (index < 0 ? 0 : index) + step))];

      if (!next) return;
      event.preventDefault();
      next.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      next.focus({ preventScroll: true });
    };

    window.addEventListener("keydown", onKey);

    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, [items]);

  return (
    <nav className="idx" aria-label="Exhibition index">
      <ol className="idx__l">
        {items.map((item) => (
          <li key={item.slug}>
            <a href={`#${item.slug}`} aria-current={current === item.slug ? "true" : undefined}>
              <span className="idx__n">{String(item.order).padStart(2, "0")}</span>
              <span className="idx__t">{item.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
