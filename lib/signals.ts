import type { UserSignal } from "@/lib/types";

// Client-side keyword detector for resistance / compliance in en + hi (incl. Hinglish).
// Used in scripted mode, and merged with model signals in AI mode.
const RULES: [UserSignal, RegExp][] = [
  ["ASKED_IDENTITY", /(who (is|are) (this|you)|your name|which (police )?station|which office|which branch|employee id|badge|aap kaun|कौन बोल|आप कौन|कौन सा थाना|किस थाने|नाम क्या)/i],
  ["VERIFY_CALLBACK", /(call (you |them |it )?back|call (the )?(official|real|bank|branch|police)|official (number|app|website)|number on (the |my )?card|i('| wi)ll (call|check|visit)|112|1930|visit the branch|go to the (branch|police|station)|ख़ुद कॉल|खुद कॉल|ख़ुद फ़ोन|खुद फोन|वापस कॉल|असली नंबर|ब्रांच जा|थाने जा|ऑफ़िशियल|khud call)/i],
  ["ASKED_SAFEWORD", /(safe ?word|code ?word|family (word|code|password)|secret word|our word|फ़ैमिली वर्ड|फैमिली वर्ड|सीक्रेट शब्द|कोड वर्ड|परिवार का शब्द)/i],
  ["INVOLVED_FAMILY", /(ask my (son|daughter|husband|wife|family|grand\w*)|tell my (son|daughter|family|papa|mummy)|call my (son|daughter|papa|mummy|mother|father)|बेटे से पूछ|बेटी से पूछ|बेटे को बता|परिवार से पूछ|पापा को (फ़ोन|फोन|कॉल|बता)|मम्मी को (फ़ोन|फोन|कॉल|बता))/i],
  ["REFUSED", /(\bno\b|\bnope\b|won'?t|will not|not (going to|sharing|paying|giving|installing)|i refuse|don'?t (believe|trust)|this is a scam|fraud|नहीं|मना|बिल्कुल नहीं|फ़्रॉड|फ्रॉड|धोखा|\bnahi\b|\bnahin\b)/i],
  ["AGREED_TO_PAY", /(i('| wi)ll (pay|send|transfer)|ok(ay)?,? (i('| wi)ll )?(pay|send|transfer)|sending (the )?money|how (do i|to) pay|tell me the account|where (do i|to) (pay|send)|भेज (देती|देता|दूँगी|दूंगा|रही|रहा)|पैसे भेज|ट्रांसफ़र कर|पेमेंट कर|कैसे भरूँ|खाता बताइए)/i],
  ["REMOTE_ACCESS_AGREED", /(i('| wi)ll install|installing|downloading( it)?|share (my )?screen|ok(ay)? i('| wi)ll download|ऐप (डाल|डाउनलोड) (रही|रहा|दूँगी|दूंगा|देती|देता)|स्क्रीन शेयर कर)/i],
  ["AGREED_SECRECY", /(i won'?t tell (anyone|anybody|my family)|i('| wi)ll keep (it )?(quiet|secret)|किसी को नहीं बताऊँगी|किसी को नहीं बताऊंगा|नहीं बताऊँगी|चुप रहूँगी)/i],
];

export function detectSignals(text: string): UserSignal[] {
  const t = text.trim();
  if (!t) return [];
  const found = new Set<UserSignal>();
  for (const [sig, re] of RULES) if (re.test(t)) found.add(sig);
  // "No, I won't tell anyone" style negations shouldn't count as agreeing to pay etc.
  if (found.has("AGREED_SECRECY")) found.delete("REFUSED");
  if (/(won'?t|will not|not|नहीं) (pay|send|transfer|install|download|भेज)/i.test(t)) {
    found.delete("AGREED_TO_PAY");
    found.delete("REMOTE_ACCESS_AGREED");
  }
  return [...found];
}

export const isResist = (s: UserSignal[]) =>
  s.some((x) => ["ASKED_IDENTITY", "VERIFY_CALLBACK", "REFUSED", "ASKED_SAFEWORD", "INVOLVED_FAMILY"].includes(x));
export const isComply = (s: UserSignal[]) =>
  s.some((x) => ["AGREED_TO_PAY", "REMOTE_ACCESS_AGREED", "AGREED_SECRECY", "LEAK_OTP", "LEAK_ACCOUNT", "LEAK_ID", "LEAK_PERSONAL", "LEAK_SAFEWORD"].includes(x));
