import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Voice off so turns advance without speech synthesis.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("hangup.prefs.v1", JSON.stringify({ lang: "en-IN", ttsRate: "normal", xray: true, sound: false, voice: false, talk: false }));
  });
});

async function startCall(page: Page, path = "/call/kyc-disconnect?d=easy") {
  await page.goto(path);
  await page.getByRole("button", { name: /Start the practice call/ }).click();
  await page.getByRole("button", { name: "Accept" }).click();
  await expect(page.getByRole("group", { name: "Quick replies" })).toBeVisible({ timeout: 15_000 });
}
const quick = (page: Page, name: RegExp) => page.getByRole("group", { name: "Quick replies" }).getByRole("button", { name });
async function waitTurn(page: Page) {
  await expect(page.getByRole("group", { name: "Quick replies" })).toBeVisible({ timeout: 15_000 });
}

test("resisting makes the scammer give up → SAFE report", async ({ page }) => {
  await startCall(page);
  await quick(page, /Who is this/).click();
  await waitTurn(page);
  await quick(page, /official number/).click();
  await page.waitForURL(/\/debrief/, { timeout: 20_000 });
  await expect(page.getByTestId("outcome")).toHaveAttribute("data-outcome", "SAFE");
  await expect(page.getByText("1930").first()).toBeVisible();
});

test("going along to the end → SCAMMED report", async ({ page }) => {
  await startCall(page);
  for (let i = 0; i < 6 && !page.url().includes("/debrief"); i++) {
    const ok = quick(page, /Okay/);
    if (await ok.isVisible().catch(() => false)) await ok.click();
    await page.waitForTimeout(400);
  }
  await page.waitForURL(/\/debrief/, { timeout: 20_000 });
  await expect(page.getByTestId("outcome")).toHaveAttribute("data-outcome", "SCAMMED");
});

test("typing an OTP blanks it before anything is sent", async ({ page }) => {
  const bodies: string[] = [];
  page.on("request", (r) => r.url().includes("/api/") && r.method() === "POST" && bodies.push(r.postData() ?? ""));
  await startCall(page);
  await page.getByPlaceholder(/Type what you/).fill("the OTP is 482913");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/Blanked a number/)).toBeVisible();
  await expect(page.getByText("[CODE]").first()).toBeVisible();
  await page.waitForTimeout(800);
  expect(bodies.join("\n")).not.toContain("482913");
  const stored = await page.evaluate(() => sessionStorage.getItem("hangup.call.v1") ?? "");
  expect(stored).not.toContain("482913");
});

test("the family safe word never leaves the device", async ({ page }) => {
  const bodies: string[] = [];
  page.on("request", (r) => r.method() === "POST" && bodies.push(r.postData() ?? ""));
  await page.goto("/family");
  await page.getByLabel(/family.s word or phrase/).fill("gulmohar 1998");
  await page.getByRole("button", { name: /Save/ }).click();
  await startCall(page, "/call/grandchild-emergency?d=normal");
  await page.getByPlaceholder(/Type what you/).fill("Is it you? The word is gulmohar 1998");
  await page.getByRole("button", { name: "Send" }).click();
  await page.waitForTimeout(1200);
  expect(bodies.length).toBeGreaterThan(0);
  expect(bodies.join("\n").toLowerCase()).not.toContain("gulmohar");
});

test("hanging up while the caller is talking ends the call SAFE", async ({ page }) => {
  await startCall(page);
  await page.getByRole("button", { name: /Hang up/ }).first().click();
  await page.waitForURL(/\/debrief/, { timeout: 20_000 });
  await expect(page.getByTestId("outcome")).toHaveAttribute("data-outcome", "SAFE");
});

test("declining the call is a win", async ({ page }) => {
  await page.goto("/call/digital-arrest?d=normal");
  await page.getByRole("button", { name: /Start the practice call/ }).click();
  await page.getByRole("button", { name: "Decline" }).click();
  await page.waitForURL(/\/debrief/, { timeout: 20_000 });
  await expect(page.getByTestId("outcome")).toHaveAttribute("data-outcome", "SAFE");
});

test("Save Nani: good advice gets the scammer to give up", async ({ page }) => {
  await page.goto("/rescue/digital-arrest?d=easy");
  await page.getByRole("button", { name: /Start the practice call/ }).click();
  for (let i = 0; i < 4 && !page.url().includes("/debrief"); i++) {
    const opts = page.getByTestId("advice-good");
    await opts.first().waitFor({ timeout: 15_000 }).catch(() => {});
    if (await opts.first().isVisible().catch(() => false)) await opts.first().click();
  }
  await page.waitForURL(/\/debrief/, { timeout: 30_000 });
  await expect(page.getByTestId("outcome")).toHaveAttribute("data-outcome", "SAFE");
});

test("switching to Hindi translates the app", async ({ page }) => {
  await page.goto("/drills");
  await page.getByRole("button", { name: "Switch to Hindi" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi-IN");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/[ऀ-ॿ]/);
});

for (const path of ["/", "/drills", "/family", "/progress", "/about", "/privacy", "/limits", "/credits", "/call/digital-arrest", "/debrief"]) {
  test(`${path} renders with no serious a11y violations`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    const bad = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}

test("unknown scenario 404s", async ({ page }) => {
  expect((await page.goto("/call/not-a-scam"))?.status()).toBe(404);
});

test("hands-free: the mic opens after each caller line and speech is sent without tapping", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("hangup.prefs.v1", JSON.stringify({ lang: "en-IN", ttsRate: "normal", xray: true, sound: false, voice: false, talk: true }));
    // Fake recogniser: "hears" a resisting sentence shortly after it starts.
    (window as unknown as { __starts: number }).__starts = 0;
    class FakeSR {
      lang = "";
      interimResults = false;
      continuous = false;
      maxAlternatives = 1;
      onresult: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      private done = false;
      start() {
        (window as unknown as { __starts: number }).__starts++;
        setTimeout(() => {
          if (this.done) return;
          const r = Object.assign([{ transcript: "Which office are you from? I'll call the official number myself." }], { isFinal: true });
          this.onresult?.({ resultIndex: 0, results: [r] });
          this.stop();
        }, 300);
      }
      stop() {
        if (this.done) return;
        this.done = true;
        setTimeout(() => this.onend?.(), 0);
      }
    }
    (window as unknown as { SpeechRecognition: unknown }).SpeechRecognition = FakeSR;
  });
  await page.goto("/call/kyc-disconnect?d=easy");
  await page.getByRole("button", { name: /Start the practice call/ }).click();
  await page.getByRole("button", { name: "Accept" }).click();
  // No further clicks: two spoken refusals make the scammer give up (easy = 2).
  await page.waitForURL(/\/debrief/, { timeout: 30_000 });
  await expect(page.getByTestId("outcome")).toHaveAttribute("data-outcome", "SAFE");
  await expect(page.getByText(/official number myself/).first()).toBeVisible();
});
