declare global {
  interface Window {
    // Only Safari on iPhone and iPad has this, and it answers only to a tap.
    DeviceMotionEvent?: { requestPermission?: () => Promise<"granted" | "denied"> };
  }
}

export async function allowMotion() {
  const motion = window.DeviceMotionEvent;

  if (!motion?.requestPermission) return true;

  try {
    return (await motion.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

/** Metres per second squared beyond gravity. A walk stays under it and a firm shake passes it on every stroke. */
const STROKE = 12;

const STROKES = 3;

const STROKE_GAP_MS = 80;

const SHAKE_MS = 1000;

/** Watches for a shake. `onReady` runs once, when the device proves it has a motion sensor. */
export function watchShake(onReady: () => void, onShake: () => void) {
  let ready = false;
  let strokes: number[] = [];

  const onMotion = ({ acceleration }: DeviceMotionEvent) => {
    // A laptop fires one event with empty readings.
    if (acceleration?.x == null || acceleration.y == null || acceleration.z == null) return;

    if (!ready) {
      ready = true;
      onReady();
    }

    if (Math.hypot(acceleration.x, acceleration.y, acceleration.z) < STROKE) return;
    const now = performance.now();

    if (now - (strokes.at(-1) ?? -Infinity) < STROKE_GAP_MS) return;
    strokes = [...strokes.filter((at) => now - at < SHAKE_MS), now];

    if (strokes.length < STROKES) return;
    strokes = [];
    onShake();
  };

  window.addEventListener("devicemotion", onMotion);

  return () => window.removeEventListener("devicemotion", onMotion);
}
