"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock, PhoneOff } from "lucide-react";
import { usePrefs } from "@/components/prefs";
import { ButtonLink, TacticChip } from "@/components/ui";
import { IncomingCall, PhoneFrame, PracticeBadge } from "@/components/phone";
import { TACTIC_LABEL } from "@/lib/i18n";

export default function Landing() {
  const { t, prefs } = usePrefs();
  const router = useRouter();
  const [declined, setDeclined] = useState(false);
  const hi = prefs.lang === "hi-IN";

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
        <div>
          <p className="font-semibold text-safe-ink">{t("landing.eyebrow")}</p>
          <h1 className="mt-4 text-[clamp(2.6rem,7vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
            {t("landing.h1a")}
            <br />
            {t("landing.h1b")}
          </h1>
          <p className="mt-6 max-w-[46ch] text-[1.2rem] leading-relaxed text-ink-2">{t("landing.sub")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/drills" size="lg">
              {t("landing.cta")}
            </ButtonLink>
            <ButtonLink href="/family" size="lg" variant="secondary">
              {t("landing.cta2")}
            </ButtonLink>
          </div>
          <p className="mt-6 flex items-center gap-2 text-[15px] text-muted">
            <Lock className="size-4" aria-hidden />
            {hi ? "कोई अकाउंट नहीं। आपका डेटा आपके फ़ोन पर ही रहता है।" : "No account. Your data stays on your phone."}
          </p>
        </div>

        <div className="relative">
          <PhoneFrame className="min-h-[600px]">
            <PracticeBadge text={hi ? "यह कॉल नकली है। ख़तरा असली है।" : "This call is fake. The danger is real."} />
            {declined ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="grid size-16 place-items-center rounded-full bg-white/10">
                  <PhoneOff className="size-7" aria-hidden />
                </div>
                <p className="text-xl font-semibold">{hi ? "अनजान नंबर न उठाना भी सही फ़ैसला है।" : "Not answering an unknown number is a valid choice."}</p>
                <button onClick={() => setDeclined(false)} className="mt-2 rounded-lg px-3 py-2 text-white/70 underline underline-offset-4 hover:text-white">
                  {hi ? "फिर से बजाएँ" : "Let it ring again"}
                </button>
              </div>
            ) : (
              <IncomingCall
                callerId={hi ? "साइबर क्राइम सेल – मुंबई" : "Cyber Crime Cell – Mumbai"}
                sub={t("ring.unknown")}
                incomingLabel={t("ring.incoming")}
                acceptLabel={t("ring.accept")}
                declineLabel={t("ring.decline")}
                initials="CC"
                onAccept={() => router.push("/call/digital-arrest?d=normal")}
                onDecline={() => setDeclined(true)}
              />
            )}
          </PhoneFrame>
        </div>
      </section>

      <section className="border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="max-w-[24ch] text-[1.9rem] font-extrabold leading-tight tracking-tight">
            {hi ? "चेतावनियाँ आदतें नहीं बदलतीं। अभ्यास बदलता है।" : "Warnings don't change behaviour. Practice does."}
          </h2>
          <dl className="mt-10 grid gap-10 md:grid-cols-3">
            {(hi ? EVIDENCE_HI : EVIDENCE).map((e) => (
              <div key={e.src} className="border-l-2 border-ink pl-5">
                <dt className="text-[2rem] font-extrabold tracking-tight">{e.big}</dt>
                <dd className="mt-2 leading-relaxed text-ink-2">
                  {e.text}{" "}
                  <a href={e.src} target="_blank" rel="noreferrer" className="whitespace-nowrap text-[15px] font-medium text-muted underline underline-offset-4">
                    {e.srcLabel}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-[1.9rem] font-extrabold tracking-tight">{hi ? "एक ड्रिल कैसे चलती है" : "How a drill goes"}</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-4">
          {(hi ? STEPS_HI : STEPS).map((s, i) => (
            <li key={s.h}>
              <span className="grid size-9 place-items-center rounded-full bg-ink text-[15px] font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{s.h}</h3>
              <p className="mt-1.5 leading-relaxed text-ink-2">{s.p}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-2" aria-label={hi ? "ठग की चालें जो आप पहचानना सीखेंगे" : "Tricks you'll learn to spot"}>
          {(Object.keys(TACTIC_LABEL["en-IN"]) as (keyof (typeof TACTIC_LABEL)["en-IN"])[]).map((k) => (
            <TacticChip key={k} tactic={k} label={TACTIC_LABEL[prefs.lang][k]} state="muted" size="sm" />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-8 rounded-3xl bg-ink p-8 text-white sm:p-12 md:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-[1.7rem] font-extrabold leading-tight tracking-tight">
              {hi ? "भरोसे के लिए बनाया गया" : "Built so you can trust it"}
            </h2>
            <p className="mt-3 max-w-[44ch] leading-relaxed text-white/70">
              {hi
                ? "हमने जान-बूझकर कुछ चीज़ें नहीं बनाईं, क्योंकि वो नए ख़तरे पैदा करतीं।"
                : "Some things we deliberately did not build, because they would create new risks."}
            </p>
            <Link href="/limits" className="mt-6 inline-block font-semibold underline underline-offset-4">
              {hi ? "हमारी ईमानदार सीमाएँ पढ़ें" : "Read our honest limits"}
            </Link>
          </div>
          <ul className="space-y-4 text-white/85">
            {(hi ? TRUST_HI : TRUST).map((x) => (
              <li key={x} className="flex gap-3 leading-snug">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#3ddc97]" aria-hidden />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

const EVIDENCE = [
  {
    big: "₹1,935 crore",
    text: "lost by Indians to “digital arrest” calls in 2024, across 1.23 lakh reported cases.",
    src: "https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt",
    srcLabel: "Inc42",
  },
  {
    big: "About 2%",
    text: "drop in phishing clicks from embedded warning-style training, in a study of 19,500 employees.",
    src: "https://today.ucsd.edu/story/cybersecurity-training-programs-dont-prevent-employees-from-falling-for-phishing-scams",
    srcLabel: "UC San Diego",
  },
  {
    big: "Rehearsal works",
    text: "Older adults who experienced a simulated scam, or helped a simulated victim, spotted fraud cues better than controls.",
    src: "https://arxiv.org/html/2601.12324v2",
    srcLabel: "CHI ’26 study",
  },
];
const EVIDENCE_HI = [
  { ...EVIDENCE[0], big: "₹1,935 करोड़", text: "2024 में भारतीयों ने “डिजिटल अरेस्ट” कॉल में गँवाए, 1.23 लाख दर्ज मामलों में।" },
  { ...EVIDENCE[1], big: "करीब 2%", text: "चेतावनी जैसी ट्रेनिंग से फ़िशिंग क्लिक में कमी, 19,500 कर्मचारियों पर हुए अध्ययन में।" },
  { ...EVIDENCE[2], big: "अभ्यास काम करता है", text: "जिन बुज़ुर्गों ने नकली स्कैम झेला, या नकली पीड़ित की मदद की, उन्होंने धोखे के संकेत बेहतर पहचाने।" },
];

const STEPS = [
  { h: "The phone rings", p: "A realistic scammer calls with a script taken from real reported scams." },
  { h: "Spot the tricks", p: "The X-ray names each pressure tactic as it happens. Tap the ones you notice." },
  { h: "Do the safe thing", p: "Ask who's calling, say you'll call the official number, ask for the family word, or just hang up." },
  { h: "Get your report", p: "See how you did, the one rule to remember, and where real help is." },
];
const STEPS_HI = [
  { h: "फ़ोन बजता है", p: "असली दर्ज मामलों की स्क्रिप्ट से एक ठग कॉल करता है।" },
  { h: "चालें पहचानिए", p: "X-ray हर दबाव वाली चाल का नाम दिखाता है। जो दिखे, उस पर टैप करें।" },
  { h: "सुरक्षित कदम उठाइए", p: "पूछिए कौन है, कहिए आप असली नंबर पर कॉल करेंगे, फ़ैमिली वर्ड पूछिए, या फ़ोन काट दीजिए।" },
  { h: "रिपोर्ट देखिए", p: "आपने कैसा किया, याद रखने का एक नियम, और असली मदद कहाँ है।" },
];

const TRUST = [
  "Codes, card numbers and IDs you type are blanked out on your device before anything is sent.",
  "Your family safe word never leaves this device.",
  "No voice cloning of real family members, ever.",
  "No surprise calls. Every drill starts with your consent.",
  "No accounts and no database. We store nothing about you.",
];
const TRUST_HI = [
  "आप जो कोड, कार्ड नंबर या ID लिखते हैं, वो भेजने से पहले आपके डिवाइस पर ही छुपा दिए जाते हैं।",
  "आपके परिवार का सीक्रेट शब्द कभी इस डिवाइस से बाहर नहीं जाता।",
  "परिवार के असली लोगों की आवाज़ की नक़ल कभी नहीं।",
  "कोई अचानक कॉल नहीं। हर ड्रिल आपकी सहमति से शुरू होती है।",
  "न अकाउंट, न डेटाबेस। हम आपके बारे में कुछ नहीं रखते।",
];
