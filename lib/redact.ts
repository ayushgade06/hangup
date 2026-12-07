import type { UserSignal } from "@/lib/types";

// ponytail: regex heuristics, not NER. Known ceiling: unusual formats slip through,
// and some ordinary 4–8 digit numbers get blanked. Documented on /limits.

export type RedactionType =
  | "CARD" | "AADHAAR" | "ACCOUNT" | "PHONE" | "EMAIL" | "UPI" | "PAN" | "IFSC" | "CODE" | "SAFEWORD";

export interface RedactResult {
  text: string;
  events: UserSignal[];
  hits: { type: RedactionType; count: number }[];
}

export function normalizeWord(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function luhn(digits: string): boolean {
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

const NUM_WORDS: Record<string, string> = {
  zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9",
  shunya: "0", ek: "1", do: "2", teen: "3", char: "4", chaar: "4", paanch: "5", panch: "5", chhe: "6", che: "6", chah: "6", saat: "7", aath: "8", nau: "9",
  "शून्य": "0", "एक": "1", "दो": "2", "तीन": "3", "चार": "4", "पांच": "5", "पाँच": "5", "छह": "6", "छः": "6", "सात": "7", "आठ": "8", "नौ": "9",
};
const MULT_WORDS = new Set(["double", "triple", "डबल", "ट्रिपल"]);

// A run of ≥4 spoken digits ("four five six one", "double five two one", "चार पांच छह सात").
function redactSpokenDigits(text: string): { text: string; n: number } {
  const tokens = text.split(/(\s+|,)/);
  let n = 0;
  const out: string[] = [];
  let run: string[] = [];
  let digits = 0;
  const flush = () => {
    if (digits >= 4) {
      // keep trailing separators outside the placeholder
      while (run.length && /^(\s+|,)$/.test(run[run.length - 1])) run.pop();
      out.push("[CODE]" + (run[run.length - 1]?.match(/[.!?]+$/)?.[0] ?? ""));
      n++;
    } else out.push(...run);
    run = [];
    digits = 0;
  };
  let pendingMult = 1;
  for (const tok of tokens) {
    const w = tok.toLowerCase().replace(/[.!?]/g, "");
    if (/^(\s+|,)$/.test(tok) || tok === "") {
      if (run.length) run.push(tok);
      else out.push(tok);
      continue;
    }
    if (MULT_WORDS.has(w)) {
      pendingMult = w.startsWith("t") || w.startsWith("ट") ? 3 : 2;
      run.push(tok);
      continue;
    }
    if (w in NUM_WORDS) {
      digits += pendingMult;
      pendingMult = 1;
      run.push(tok);
      continue;
    }
    pendingMult = 1;
    flush();
    out.push(tok);
  }
  flush();
  return { text: out.join(""), n };
}

const AMOUNT_BEFORE = /(₹|rs\.?|inr|rupees?|रुपये|रुपए)\s*$/i;
const AMOUNT_AFTER = /^\s*(rupees?|rs\b|रुपये|रुपए|lakh|लाख|crore|करोड़|thousand|hazaar|हज़ार|हजार)/i;
const CODE_CONTEXT = /(otp|code|pin|password|passcode|cvv|ओटीपी|कोड|पिन|पासवर्ड)/i;
const ACCOUNT_CONTEXT = /(account|a\/c|acct|खाता|अकाउंट)/i;

export function redact(input: string, opts: { safeWord?: string | null } = {}): RedactResult {
  let text = input;
  const counts = new Map<RedactionType, number>();
  const events = new Set<UserSignal>();
  const hit = (t: RedactionType, ev: UserSignal) => {
    counts.set(t, (counts.get(t) ?? 0) + 1);
    events.add(ev);
  };

  // Safe word first (it can be any text).
  if (opts.safeWord) {
    const target = normalizeWord(opts.safeWord);
    if (target.length >= 2) {
      const words = text.split(/(\s+)/);
      const nTarget = target.split(" ").length;
      // sliding window over word tokens
      const wordIdx = words.map((w, i) => (/\s+/.test(w) || w === "" ? -1 : i)).filter((i) => i >= 0);
      for (let s = 0; s + nTarget <= wordIdx.length; s++) {
        const span = wordIdx.slice(s, s + nTarget);
        const joined = normalizeWord(span.map((i) => words[i]).join(" "));
        if (joined === target) {
          words[span[0]] = "[SAFEWORD]";
          for (let k = span[0] + 1; k <= span[span.length - 1]; k++) words[k] = "";
          hit("SAFEWORD", "LEAK_SAFEWORD");
        }
      }
      text = words.join("").replace(/\s{2,}/g, " ");
    }
  }

  text = text.replace(/[\w.+-]+@[\w-]+\.[\w.]{2,}/g, () => (hit("EMAIL", "LEAK_PERSONAL"), "[EMAIL]"));
  text = text.replace(/\b[\w.-]{2,}@[a-zA-Z]{2,}\b/g, () => (hit("UPI", "LEAK_ACCOUNT"), "[UPI]"));
  text = text.replace(/\b[A-Za-z]{5}[0-9]{4}[A-Za-z]\b/g, () => (hit("PAN", "LEAK_ID"), "[PAN]"));
  text = text.replace(/\b[A-Za-z]{4}0[A-Za-z0-9]{6}\b/g, (m) =>
    /\d/.test(m) ? (hit("IFSC", "LEAK_ACCOUNT"), "[IFSC]") : m,
  );

  // Digit runs (allowing single spaces/dashes inside), most specific first.
  text = text.replace(/(?<![\d₹])\d(?:[ -]?\d){3,18}(?!\d)/g, (m, offset: number, whole: string) => {
    const digits = m.replace(/\D/g, "");
    const before = whole.slice(Math.max(0, offset - 12), offset);
    const after = whole.slice(offset + m.length, offset + m.length + 12);
    if (AMOUNT_BEFORE.test(before) || AMOUNT_AFTER.test(after)) return m;
    const ctx = whole.slice(Math.max(0, offset - 30), offset);
    const len = digits.length;
    // "+91 98765 43210" / "91-9876543210" is a phone, not a 12-digit Aadhaar.
    if (/^91[6-9]\d{9}$/.test(digits) && (whole[offset - 1] === "+" || /^91[ -]/.test(m)))
      return hit("PHONE", "LEAK_PERSONAL"), "[PHONE]";
    if (len >= 13 && len <= 19 && luhn(digits)) return hit("CARD", "LEAK_ACCOUNT"), "[CARD]";
    if (len === 12 && /^[2-9]/.test(digits)) return hit("AADHAAR", "LEAK_ID"), "[AADHAAR]";
    if (len >= 9 && len <= 18 && ACCOUNT_CONTEXT.test(ctx)) return hit("ACCOUNT", "LEAK_ACCOUNT"), "[ACCOUNT]";
    if (/^(\+?91)?[6-9]\d{9}$/.test(digits)) return hit("PHONE", "LEAK_PERSONAL"), "[PHONE]";
    if (len >= 9) return hit("ACCOUNT", "LEAK_ACCOUNT"), "[ACCOUNT]";
    if (len >= 4 && len <= 8) {
      // A bare 4-digit year is not a code unless a code word is nearby.
      const isYear = len === 4 && /^(19|20)\d\d$/.test(digits);
      if (isYear && !CODE_CONTEXT.test(ctx)) return m;
      return hit("CODE", "LEAK_OTP"), "[CODE]";
    }
    return m;
  });
  text = text.replace(/\+\[PHONE\]/g, "[PHONE]");

  const spoken = redactSpokenDigits(text);
  if (spoken.n) {
    text = spoken.text;
    counts.set("CODE", (counts.get("CODE") ?? 0) + spoken.n);
    events.add("LEAK_OTP");
  }

  return {
    text,
    events: [...events],
    hits: [...counts].map(([type, count]) => ({ type, count })),
  };
}
