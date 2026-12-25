import record from "../data/clock-2038.json";
import { ClockRecordSchema, MACHINE_STATES, type CheckedMachine, type MachineState } from "./types";

/** The machines checked against the 2038 clock. Kept in the repository, not the database: a check counts once its evidence is reviewed. */
export const { machines: checkedMachines } = ClockRecordSchema.parse(record);

export function countStates(machines: readonly CheckedMachine[]): Record<MachineState, number> {
  const counts: Record<MachineState, number> = { living: 0, gone: 0, silent: 0 };

  for (const state of MACHINE_STATES) counts[state] = machines.filter((machine) => machine.state === state).length;

  return counts;
}
