import { MACHINE_STATES, type MachineState } from "@rattle/catalogue";
import { checkedMachines, countStates } from "@rattle/catalogue/clock-2038";

import { CLOCK, machinesChecked, two } from "@/lib/exhibit";

const RULE: Record<MachineState, { name: string; words: string }> = {
  living: { name: "Living", words: "The check shows the machine can still jump from 2038 back to 1901." },
  gone: { name: "Gone", words: "Evidence about the exact program the machine runs shows it can no longer make the jump." },
  silent: {
    name: "Silent",
    words: "The machine gives no answer, or an answer that settles nothing. Silent never counts as gone.",
  },
};

/** The 2038 clock: a failure on show, with the count of machines checked for it and the rule that sorts them. */
export function ClockExhibit({ order }: { order: number }) {
  const checked = checkedMachines.length;
  const counts = countStates(checkedMachines);

  return (
    <section id={CLOCK.slug} className="ex ex--clock" tabIndex={-1} aria-labelledby={`${CLOCK.slug}-title`}>
      <div className="wrap clock__head lab__head">
        <p className="lab__no" aria-hidden="true">
          {two(order)}
        </p>
        <div>
          <h2 className="lab__h" id={`${CLOCK.slug}-title`}>
            {CLOCK.headline}
          </h2>
          <p className="lab__title">
            {CLOCK.title}, exhibit {order} of {order}
          </p>
        </div>
      </div>

      <div className="clock__stage">
        <div className="clock__wall">
          <div className="clock__plate">
            <img
              className="clock__img"
              src="/media/clock-2038.jpg"
              alt="A rattlesnake skeleton bent into a ring hangs in a dark museum hall, its jaws about to close on its own rattle, with five visitors looking up at it"
              width={1600}
              height={1000}
              loading="lazy"
            />
            <p className="clock__count" data-testid="clock-count">
              <span className="clock__n">{checked}</span>{" "}
              <span className="clock__w">
                {machinesChecked(checked)} for <em>the fall back to 1901</em>
              </span>
            </p>
          </div>
        </div>
        <div className="clock__dates">
          <p>
            <span>19 January 2038</span>
            <span className="clock__t">03:14:07 UTC</span>
          </p>
          <p>
            <span>one second later</span>
            <span>13 December 1901</span>
          </p>
        </div>
      </div>

      <div className="wrap clock__rule">
        <div className="clock__text">
          <p className="lab__cap">
            A signed 32-bit clock counts seconds from 1 January 1970. On 19 January 2038 it runs out of room, and one
            second later it reads 1901.{" "}
            <a className="lab__src" href="https://en.wikipedia.org/wiki/Year_2038_problem">
              Source
            </a>
          </p>
          <p className="lab__cap">
            Machines are checked by hand, one at a time. A machine counts only when a second person reaches the same
            state from the same evidence.
          </p>
        </div>
        <dl className="clock__states">
          {MACHINE_STATES.map((state) => (
            <div key={state} data-testid={`clock-${state}`}>
              <dt>
                {RULE[state].name} <span>{counts[state]}</span>
              </dt>
              <dd>{RULE[state].words}</dd>
            </div>
          ))}
        </dl>
        <p className="clock__limit">
          {checked === 0 ? "No machine has been checked yet, so these zeros say nothing about the machines out there. " : null}
          The count covers only machines that were checked, never the whole world. It names no owner and no place unless
          the owner agrees.
        </p>
      </div>
    </section>
  );
}
