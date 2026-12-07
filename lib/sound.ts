// Synthesised ringtone (no audio assets). Only plays when the user enabled sound.
let ctx: AudioContext | null = null;

export function startRingtone(): () => void {
  try {
    ctx ??= new AudioContext();
  } catch {
    return () => {};
  }
  const ac = ctx;
  let stopped = false;
  const burst = () => {
    if (stopped) return;
    const t = ac.currentTime;
    for (const [i, f] of [440, 480].entries()) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.05);
      g.gain.setValueAtTime(0.06, t + 1.4);
      g.gain.linearRampToValueAtTime(0, t + 1.5);
      o.connect(g).connect(ac.destination);
      o.start(t + i * 0.001);
      o.stop(t + 1.55);
    }
    if ("vibrate" in navigator) navigator.vibrate?.([400, 200, 400]);
  };
  burst();
  const id = setInterval(burst, 3000);
  return () => {
    stopped = true;
    clearInterval(id);
    if ("vibrate" in navigator) navigator.vibrate?.(0);
  };
}
