// Thin wrapper over the Web Speech API. Everything is feature-detected;
// callers must work without it (captions + tap/type are always available).

/* eslint-disable @typescript-eslint/no-explicit-any */
type SR = any;

export const isTTSSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const isSTTSupported = () =>
  typeof window !== "undefined" && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

let voicesCache: SpeechSynthesisVoice[] = [];
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isTTSSupported()) return Promise.resolve([]);
  const v = window.speechSynthesis.getVoices();
  if (v.length) return Promise.resolve((voicesCache = v));
  return new Promise((resolve) => {
    const done = () => resolve((voicesCache = window.speechSynthesis.getVoices()));
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1200);
  });
}

export function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | undefined {
  const base = lang.split("-")[0];
  return (
    voices.find((v) => v.lang === lang && /google|natural|neural/i.test(v.name)) ??
    voices.find((v) => v.lang === lang) ??
    voices.find((v) => v.lang.replace("_", "-") === lang) ??
    voices.find((v) => v.lang.startsWith(base))
  );
}

export async function hasVoiceFor(lang: string) {
  return Boolean(pickVoice(await loadVoices(), lang));
}

/** Speak text; resolves when done, cancelled, or on error. */
export async function speak(text: string, o: { lang: string; rate?: number; pitch?: number }): Promise<void> {
  if (!isTTSSupported()) return;
  const voices = voicesCache.length ? voicesCache : await loadVoices();
  const synth = window.speechSynthesis;
  synth.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text.replace(/\*[^*]+\*/g, ""));
    u.lang = o.lang;
    const v = pickVoice(voices, o.lang);
    if (v) u.voice = v;
    u.rate = o.rate ?? 0.95;
    u.pitch = o.pitch ?? 1;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    synth.speak(u);
    // Safety net: some engines never fire onend.
    setTimeout(resolve, 2000 + text.length * 90);
  });
}

export function stopSpeaking() {
  if (isTTSSupported()) window.speechSynthesis.cancel();
}

export type ListenError = "not-allowed" | "no-speech" | "network" | "unsupported" | "other";

/** Push-to-talk. Returns a stop() handle. Interim text streams to onText. */
export function listen(o: {
  lang: string;
  onText: (text: string, final: boolean) => void;
  onEnd: () => void;
  onError: (e: ListenError) => void;
}): { stop: () => void } {
  const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Ctor) {
    o.onError("unsupported");
    return { stop() {} };
  }
  const rec: SR = new Ctor();
  rec.lang = o.lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  let finalText = "";
  rec.onresult = (e: any) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += r[0].transcript;
      else interim += r[0].transcript;
    }
    o.onText((finalText + interim).trim(), !interim);
  };
  rec.onerror = (e: any) => {
    const map: Record<string, ListenError> = { "not-allowed": "not-allowed", "service-not-allowed": "not-allowed", "no-speech": "no-speech", network: "network" };
    o.onError(map[e.error] ?? "other");
  };
  rec.onend = () => o.onEnd();
  const timer = setTimeout(() => rec.stop(), 10_000);
  rec.start();
  return {
    stop() {
      clearTimeout(timer);
      try {
        rec.stop();
      } catch {}
    },
  };
}
