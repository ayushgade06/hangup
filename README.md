# HangUp! — the fire drill for scam calls

We built a scammer, on purpose, so families can practise hanging up on one.

HangUp! is a two-minute practice phone call with an AI scam caller. It follows the playbooks behind India's “digital arrest”, KYC, parcel, refund and grandchild-in-trouble scams. While you talk, the **Manipulation X-ray** names each trick as it happens. Afterwards a report card shows what you did well, and gives the one rule to remember and the real helplines (1930, cybercrime.gov.in, Chakshu).

Built for SafeSpace Hacks.

## What you can do

- **Take the call.** The phone rings, you answer, and the caller works through a staged script. Talk to it hands-free, the way you would on a real call: the mic opens after the caller speaks and sends when you stop. You can also tap a quick reply or type.
- **Save Nani.** Coach an AI grandmother through a scam call. Your advice decides whether she resists.
- **Family pact.** Set a family safe word that stays on this device. Share a drill link with a parent.
- **Progress.** See your drill history and take a 6-question before/after check.
- **English and Hindi** throughout, including the AI caller.

## How it works

| Piece | Where |
| --- | --- |
| Scenario engine: picks the stage, and so the ground-truth tactic | `lib/turnHandler.ts` (`planTurn`), `lib/engine/scripted.ts` |
| AI caller (Claude, structured JSON output, server-only prompts) | `lib/claude.ts`, `lib/prompts.ts`, `lib/scenarios/server.ts` |
| Scripted fallback (timeouts, refusals, no key, rate limits) | `lib/engine/scripted.ts`, `lib/turnClient.ts` |
| On-device redaction before any request (OTP, card, Aadhaar, PAN, UPI, phone, safe word…) | `lib/redact.ts` |
| Output filter on model text (links, numbers, UPI IDs, remote-access app names) | `lib/outputFilter.ts` |
| Call state machine and scoring (fixed rules, never the AI) | `lib/callMachine.ts`, `lib/score.ts` |
| Voice (browser speech synthesis and recognition, feature-detected) | `lib/speech.ts` |

Rules the code enforces:

- The outcome is never decided by the AI.
- The model never chooses the stage.
- Model output is validated with Zod, then filtered.
- Any failure falls back to the written script. The user never sees an error, only an “offline script” label.

## Run it

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY (optional — without it drills use the scripts)
npm run dev
```

## Test it

```bash
npm run typecheck
npm run lint
npm test                  # 156 unit + route-handler tests (Vitest)
npx playwright install chromium
npm run test:e2e          # 40 end-to-end tests, desktop + mobile, incl. axe accessibility scans
npm run build && npm run check:bundle   # proves server-only prompt text is not in the client bundle
npm run smoke:ai -- http://localhost:3000   # real-API smoke test (costs a few cents; needs a running server with a key)
```

The E2E suite runs against a production build. The AI is replaced by labelled mock output (`E2E_MOCK_AI=1`, `mode:"mock"`), which is ignored on Vercel.

## Deploy (Vercel)

1. Import the repo in Vercel (framework: Next.js).
2. Set `ANTHROPIC_API_KEY`, `TURN_MODEL`, `DRILLS_AI_ENABLED=true`, `RATE_LIMIT_PER_MIN` and `NEXT_PUBLIC_SITE_URL` as environment variables. Do **not** set `E2E_MOCK_AI`.
3. Deploy, then check `/api/health` returns `{"ok":true,"ai":true}`.
4. Set a spend limit on the Anthropic key.

## Privacy and limits

There are no accounts, no database and no transcript storage. Server logs hold technical fields only, never text. See `/privacy` and `/limits` in the app, and [PROGRESS.md](PROGRESS.md) for decisions and known gaps.

## License

MIT. See [LICENSE](LICENSE) and [CREDITS.md](CREDITS.md).
