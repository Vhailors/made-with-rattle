"use client";

import { useState } from "react";

type Side = { src: string; label: string };

// Two renders of the same scene share one frame; a range input moves the cut so
// the comparison works by keyboard and touch as well as by pointer.
export function CompareSlider({ left, right, width, height }: { left: Side; right: Side; width: number; height: number }) {
  const [split, setSplit] = useState(50);

  return (
    <figure className="compare" style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={right.src} alt={right.label} className="compare__img" width={width} height={height} />
      <div className="compare__clip" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
        <img src={left.src} alt={left.label} className="compare__img" width={width} height={height} />
      </div>
      <div className="compare__line" style={{ left: `${split}%` }} aria-hidden="true" />
      <span className="compare__tag compare__tag--left">{left.label}</span>
      <span className="compare__tag compare__tag--right">{right.label}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(event) => setSplit(Number(event.target.value))}
        aria-label={`Show more of ${left.label} or ${right.label}`}
        className="compare__range"
      />
    </figure>
  );
}
