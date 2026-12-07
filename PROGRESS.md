# Progress log

## Status (2026-12-06)

All milestones in `HACKATHON_PROJECT_PLAN.md` are built and run locally against a production build. The app is **not deployed yet**: the Vercel CLI isn't installed on the build machine, and no Vercel credentials were available.

| Check | Result |
| --- | --- |
| `tsc --noEmit` | pass |
| ESLint | 0 errors (7 warnings, `react-hooks/purity` on `Date.now()` in event handlers) |
| Vitest unit + route handlers | 156 / 156 pass |
| Playwright E2E (desktop + Pixel 7) incl. axe WCAG 2 A/AA on every route | 40 / 40 pass |
| `next build` + bundle sentinel check | pass: server prompt text absent from `.next/static` |
| Real-API smoke test (5 scenarios × 5 turns, en-IN, `claude-opus-5-5`) | 25/25 schema-valid, 25/25 AI (0 fallbacks), **p50 2.6 s, p95 3.6 s** |
| Live browser run (Chrome, real AI) | digital-arrest drill → scammer gave up → SAFE report with AI coaching |

## Decisions and deviations from the plan

- **The engine picks the stage, not the model.** In the first smoke run the model chose its own stage advance. That gave 4/25 schema failures (`invalid` fallbacks) and stalled stages. `planTurn()` now picks the stage and the give-up deterministically: went along → next stage; resisted → stay; enough resistance → give up. The model only writes the line. Result: 0 fallbacks, and ground-truth tactics by construction.
- **Long model lines are trimmed to whole sentences (≤260 chars)** instead of being rejected.
- **Helper mode:** decision prompts and options are always scripted. The model writes only the scammer line and Nani's reaction, so `decisionPrompt` was dropped from the schema.
- **Mock mode guard:** `E2E_MOCK_AI==="1" && !VERCEL`, not `NODE_ENV==='test'`. `next start` forces production, so the plan's guard couldn't be used for E2E against a real build. Mock output is always labelled `mode:"mock"`.
- **cacheComponents / partial prefetching disabled.** Activity-preserved navigation would keep a call's state machine alive across visits.
- **`motion` added** (not in the plan's list) for caption and chip animation. It respects reduced motion.
- **Lint rules relaxed:** `react-hooks/set-state-in-effect` is off, because reading localStorage once after mount is the SSR-safe pattern here. `react-hooks/purity` is a warning (false positives in event handlers).
- **Hands-free talk mode** (added from user feedback). After the caller finishes speaking, the mic opens. When the person stops talking, the browser's recogniser ends the utterance and the text is redacted and sent. Typing and quick replies remain. It defaults on where the browser supports speech recognition, and the toggle is on the consent card. In Chrome, recognition audio is processed by Google; this is disclosed on `/privacy` and `/limits`.
- **Call screen redesigned as a real in-call UI:** status bar, centred caller and timer, a pulse while the caller speaks, live captions instead of chat bubbles, and a dialer dock (Speaker / Talk / Type, round red hang-up).
- **Accessibility fix:** the `safe` colour changed from #0e9f6e to #047857 (white text was 3.3:1; now 5.5:1).

## Bugs found by tests and fixed

- Redaction: `+91 98765 43210` was labelled Aadhaar (12 digits); it is now a phone number. Trailing punctuation after spoken digits was swallowed.
- Storage: `getProgress()` returned a shared default object, so `addDrill` mutated it and “Clear all my data” didn't clear drills until reload.

## Known gaps

- Not deployed (see README → Deploy).
- No pilot study yet. Any numbers shared must be labelled as an informal pilot.
- The Hindi smoke test was not run against the real API (only en-IN). Hindi scripted lines and UI are covered by tests.
- The rate limiter is in-memory per instance.
- Hands-free mode was verified with a simulated recogniser in E2E. Real-microphone behaviour depends on the browser and device.
