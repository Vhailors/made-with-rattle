"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// raijuna.com's route adds one to the day's number for these two names. Its README,
// under "Handoff counter", is the contract; it answers only our own sites' live
// addresses, so a press on a preview or a local build is not counted.
const COUNTER = "https://www.raijuna.com/api/handoff";

const OTHER = { name: "Built with Blood", line: "Find your match in Blood.", url: "https://builtwithblood.com" };

const HIDDEN_UNTIL = "corner-sticker-hidden-until";

const HIDDEN_FOR = 30 * 24 * 60 * 60 * 1000;

// How long the pointer may be off the sticker before it closes, so a hand can cross the gap to the label.
const LEAVE_MS = 260;

const DROP = "M60 9C60 9 97 45 97 70A37 37 0 0 1 23 70C23 45 60 9 60 9Z";

const BARS = [3, 1.5, 5, 2, 1.5, 6, 2, 3.5, 1.5, 4, 2, 6, 1.5, 3];

// A browser can refuse storage. The sticker then shows, and Hide holds until the next page load.
function isHidden() {
  try {
    return Number(localStorage.getItem(HIDDEN_UNTIL)) > Date.now();
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);

  return () => window.removeEventListener("storage", onChange);
}

function keepHidden() {
  try {
    localStorage.setItem(HIDDEN_UNTIL, String(Date.now() + HIDDEN_FOR));
  } catch {
    // Nothing to keep it in.
  }
}

// Only measure controls and credits in view. Work upwards from the fixed corner,
// leaving a gap above each obstacle, including the exhibition's sticky index.
function keepClear(sticker: HTMLElement, avoid: string) {
  const visible = new Set<Element>();

  const place = () => {
    const { left, height } = sticker.getBoundingClientRect();
    const bottom = window.innerHeight - parseFloat(getComputedStyle(sticker).bottom);
    let edge = bottom;
    const boxes = Array.from(visible).flatMap((element) => Array.from(element.getClientRects()));

    for (const rect of boxes.sort((a, b) => b.bottom - a.bottom)) {
      if (rect.right <= left || rect.top >= edge || rect.bottom <= edge - height) continue;

      if (rect.top > height + 16) edge = rect.top - 8;
    }

    sticker.style.translate = `0 ${edge - bottom}px`;
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }

    place();
  });

  for (const element of document.querySelectorAll(`main button, main input, ${avoid}`)) observer.observe(element);
  window.addEventListener("scroll", place, { passive: true });
  window.addEventListener("resize", place);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", place);
    window.removeEventListener("resize", place);
  };
}

/** Built with Blood's own mark as a die-cut sticker, with the paper back that shows where it has peeled. */
function Drop() {
  return (
    <span className="sticker__die" aria-hidden="true">
      <span className="sticker__front">
        <svg viewBox="0 0 120 120">
          <radialGradient id="sticker-drop" gradientUnits="userSpaceOnUse" cx="46" cy="58" r="66">
            <stop offset="0" stopColor="#ff6a65" />
            <stop offset=".42" stopColor="#be0013" />
            <stop offset="1" stopColor="#690410" />
          </radialGradient>
          <path d={DROP} fill="#cfcac2" stroke="#cfcac2" strokeWidth="15" strokeLinejoin="round" />
          <path d={DROP} fill="#fff" stroke="#fff" strokeWidth="13" strokeLinejoin="round" />
          <path d={DROP} fill="url(#sticker-drop)" />
          <path d="M41 55c-6 9-8 18-5 26" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="sticker__back">
        <svg viewBox="0 0 120 120">
          <linearGradient id="sticker-back" x1=".2" y1=".2" x2=".85" y2=".85">
            <stop offset="0" stopColor="#fffefb" />
            <stop offset=".62" stopColor="#e9e5dd" />
            <stop offset="1" stopColor="#a7a199" />
          </linearGradient>
          <path d={DROP} fill="url(#sticker-back)" stroke="url(#sticker-back)" strokeWidth="14" strokeLinejoin="round" />
        </svg>
      </span>
    </span>
  );
}

/**
 * The sticker in the corner that recommends our other site. `site` is the name raijuna.com's counter
 * lists for this address. The link joins the page when a visitor first opens the sticker, never before.
 * corner-sticker.css keeps it off the pages and moments it does not belong to.
 */
export function CornerSticker({ site, avoid }: { site: string; avoid: string }) {
  const [dismissed, setDismissed] = useState(false);
  const hidden = useSyncExternalStore(subscribe, isHidden, () => true);
  const shown = !dismissed && !hidden;
  const [open, setOpen] = useState(false);
  const [linked, setLinked] = useState(false);
  const root = useRef<HTMLElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const leaving = useRef<number>(undefined);
  const openAtPress = useRef(false);

  const turn = (next: boolean) => {
    window.clearTimeout(leaving.current);
    setOpen(next);

    if (next) setLinked(true);
  };

  useEffect(() => () => window.clearTimeout(leaving.current), []);

  useEffect(() => {
    if (shown && root.current) return keepClear(root.current, avoid);
  }, [shown, avoid]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      // The label's buttons vanish with it, so the keyboard goes back to the sticker.
      if (root.current?.contains(document.activeElement)) tab.current?.focus();
      setOpen(false);
    };

    const onPress = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  if (!shown) return null;

  return (
    <aside
      ref={root}
      className="sticker"
      data-open={open || undefined}
      aria-label="Another site of ours"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") turn(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(leaving.current);
        leaving.current = window.setTimeout(() => setOpen(false), LEAVE_MS);
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) turn(false);
      }}
    >
      <button
        ref={tab}
        type="button"
        className="sticker__tab"
        aria-label="Show what we recommend"
        aria-expanded={open}
        aria-controls="sticker-label"
        onPointerDown={() => {
          openAtPress.current = open;
        }}
        onClick={(event) => {
          // A click without a pointer, from Enter or Space, has no press before it.
          turn(!(event.detail === 0 ? open : openAtPress.current));
        }}
      >
        <Drop />
      </button>
      <div className="sticker__label" id="sticker-label">
        <p className="sticker__small">Also ours</p>
        <p className="sticker__name">{OTHER.name}</p>
        <p className="sticker__line">{OTHER.line}</p>
        <div className="sticker__acts">
          {linked ? (
            <a
              className="sticker__go"
              href={OTHER.url}
              rel="nofollow"
              onClick={() => navigator.sendBeacon?.(COUNTER, JSON.stringify({ from: site, to: OTHER.name }))}
            >
              Open
            </a>
          ) : null}
          <button
            type="button"
            className="sticker__hide"
            onClick={() => {
              turn(false);
              keepHidden();
              setDismissed(true);
            }}
          >
            Hide
          </button>
        </div>
        <span className="sticker__code" aria-hidden="true">
          {BARS.map((width, index) => (
            <i key={index} style={{ width: `${width}%` }} />
          ))}
        </span>
      </div>
    </aside>
  );
}
