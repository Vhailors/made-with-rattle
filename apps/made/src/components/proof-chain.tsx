const STEPS = [
  { name: "Source", note: "your .rt file", x: 0 },
  { name: "MIR", note: "contract proved here", x: 200 },
  { name: "x86 bytes", note: "the file that runs", x: 400 },
  { name: "x86 model", note: "gives bytes meaning", x: 600 },
] as const;

const SAYS = "Source to MIR is trusted. MIR to x86 bytes is proved. The run of those bytes on the x86 model is proved.";

const LINKS = [
  { x: 150, words: "trusted" },
  { x: 350, words: "proved" },
  { x: 550, words: "proved" },
] as const;

/** The same four steps from top to bottom, for a phone's width. */
function Tall() {
  return (
    <svg className="chain__tall" viewBox="0 0 300 412" role="img" aria-label={SAYS}>
      {STEPS.map((step, i) => (
        <g key={step.name}>
          <rect className="chain__box" x="1" y={i * 116 + 1} width="298" height="62" />
          <text className="chain__name" x="150" y={i * 116 + 28}>
            {step.name}
          </text>
          <text className="chain__note" x="150" y={i * 116 + 48}>
            {step.note}
          </text>
        </g>
      ))}
      {LINKS.map((link, i) => (
        <g key={link.x} className={link.words === "proved" ? "chain__link" : "chain__link chain__link--trusted"}>
          <line x1="150" y1={i * 116 + 63} x2="150" y2={i * 116 + 105} />
          <path d={`M150 ${i * 116 + 114}l-7 -10h14z`} />
          <text x="196" y={i * 116 + 95}>
            {link.words}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** The four steps of a build, and which of the steps between them is proved. */
export function ProofChain() {
  return (
    <figure className="chain">
      <Tall />
      <svg className="chain__wide" viewBox="0 0 750 104" role="img" aria-label={SAYS}>
        {STEPS.map((step) => (
          <g key={step.name}>
            <rect className="chain__box" x={step.x + 1} y="1" width="148" height="68" />
            <text className="chain__name" x={step.x + 75} y="32">
              {step.name}
            </text>
            <text className="chain__note" x={step.x + 75} y="53">
              {step.note}
            </text>
          </g>
        ))}
        {LINKS.map((link) => (
          <g key={link.x} className={link.words === "proved" ? "chain__link" : "chain__link chain__link--trusted"}>
            <line x1={link.x} y1="35" x2={link.x + 42} y2="35" />
            <path d={`M${link.x + 49} 35l-9 -6v12z`} />
            <text x={link.x + 25} y="96">
              {link.words}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        The contract is proved about MIR and carried to the bytes. The step from source to MIR, and the match between the model
        and a real processor, are trusted.
      </figcaption>
    </figure>
  );
}
