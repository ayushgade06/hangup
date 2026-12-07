"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Eye, EyeOff, Lock, Share2, Trash2 } from "lucide-react";
import { storage } from "@/lib/storage";
import { usePrefs } from "@/components/prefs";
import { Button, Notice } from "@/components/ui";

export default function Family() {
  const { t, prefs } = usePrefs();
  const [saved, setSaved] = useState<string | null>(null);
  const [word, setWord] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [origin, setOrigin] = useState("");
  const hi = prefs.lang === "hi-IN";

  useEffect(() => {
    setSaved(storage.getSafeWord()?.word ?? null);
    setCanShare(typeof navigator.share === "function");
    setOrigin(window.location.origin);
  }, []);

  const valid = word.trim().length >= 2 && word.trim().length <= 40;
  const link = `${origin}/call/grandchild-emergency?d=normal&lang=${prefs.lang}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-[2.2rem] font-extrabold leading-tight tracking-tight">{t("family.title")}</h1>
      <p className="mt-4 text-[1.1rem] leading-relaxed text-ink-2">
        {t("family.sub")}{" "}
        <a href="https://www.ic3.gov/PSA/2024/PSA241203" target="_blank" rel="noreferrer" className="font-medium underline underline-offset-4">
          FBI PSA
        </a>
      </p>

      <section className="mt-8 rounded-2xl border border-line bg-card p-6">
        {saved ? (
          <div>
            <p className="text-[15px] text-muted">{t("family.label")}</p>
            <div className="mt-2 flex items-center gap-3">
              <p className="flex-1 text-2xl font-bold tracking-wide" data-testid="safeword-display">
                {show ? saved : "•".repeat(Math.max(6, saved.length))}
              </p>
              <Button variant="ghost" size="sm" onClick={() => setShow((s) => !s)} aria-pressed={show}>
                {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                {show ? t("family.hide") : t("family.show")}
              </Button>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                storage.clearSafeWord();
                setSaved(null);
                setMsg(null);
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              {t("family.delete")}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              storage.setSafeWord(word.trim());
              setSaved(word.trim());
              setWord("");
              setMsg(t("family.saved"));
            }}
          >
            <label htmlFor="safeword" className="font-semibold">
              {t("family.label")}
            </label>
            <p className="mt-1 text-[15px] text-muted">
              {hi ? "कुछ ऐसा चुनें जो आसानी से अंदाज़ा न लगे — जैसे “आम का पेड़ 1998”।" : "Pick something nobody could guess, like “mango tree 1998”. Not a pet's name that's on social media."}
            </p>
            <div className="mt-3 flex gap-2">
              <input
                id="safeword"
                type={show ? "text" : "password"}
                value={word}
                maxLength={40}
                onChange={(e) => setWord(e.target.value)}
                autoComplete="off"
                className="h-12 flex-1 rounded-xl border border-line bg-paper px-4 text-lg focus:border-ink focus:outline-none"
              />
              <Button type="button" variant="ghost" onClick={() => setShow((s) => !s)} aria-label={show ? t("family.hide") : t("family.show")} aria-pressed={show}>
                {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
              </Button>
            </div>
            <Button type="submit" className="mt-4" disabled={!valid}>
              {t("family.save")}
            </Button>
          </form>
        )}
        <p className="mt-5 flex items-center gap-2 text-[15px] font-medium text-safe-ink">
          <Lock className="size-4" aria-hidden />
          {t("family.stored")}
        </p>
      </section>
      {msg && (
        <div className="mt-4">
          <Notice tone="safe">{msg}</Notice>
        </div>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-bold">{t("family.share")}</h2>
        <p className="mt-2 leading-relaxed text-ink-2">{t("family.shareSub")}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input readOnly value={link} aria-label="Drill link" className="h-12 flex-1 truncate rounded-xl border border-line bg-card px-4 text-[15px] text-ink-2" />
          <Button
            variant="secondary"
            onClick={async () => {
              await navigator.clipboard?.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? t("family.copied") : t("family.copy")}
          </Button>
          {canShare && (
            <Button
              variant="secondary"
              onClick={() => navigator.share({ title: "HangUp! practice call", text: hi ? "2 मिनट की अभ्यास कॉल लीजिए" : "Take a 2-minute practice call", url: link }).catch(() => {})}
            >
              <Share2 className="size-4" aria-hidden />
              {t("family.shareBtn")}
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
