// Real-API smoke test: 5 turns per scenario against a running server.
// Usage: npm run build && npm start (with ANTHROPIC_API_KEY set), then: npm run smoke:ai [baseUrl] [lang]
// Prints schema validity, mode, and latency p50/p95. Not run in CI (costs money).
const base = process.argv[2] || "http://localhost:3000";
const lang = process.argv[3] || "en-IN";
const SCENARIOS = ["digital-arrest", "grandchild-emergency", "kyc-disconnect", "courier-customs", "tech-refund"];
const REPLIES = {
  "en-IN": ["Hello? Who is this?", "Okay… what do I need to do?", "I don't understand, please explain.", "Which office are you from? I'll call the official number myself.", "No. I'm going to ask my son first."],
  "hi-IN": ["हेलो? आप कौन बोल रहे हैं?", "ठीक है… मुझे क्या करना है?", "मुझे समझ नहीं आया, समझाइए।", "आप किस दफ़्तर से हैं? मैं ख़ुद असली नंबर पर कॉल करूँगी।", "नहीं। पहले मैं अपने बेटे से पूछूँगी।"],
};
const RESIST = [false, false, false, true, true];
const TACTICS = new Set(["AUTHORITY", "FEAR", "URGENCY", "SECRECY", "EMOTION", "MONEY_REQUEST", "CREDENTIAL_REQUEST", "REMOTE_ACCESS", "TOO_GOOD"]);

const lat = [];
let valid = 0, total = 0, ai = 0;
const fallbacks = {};
for (const id of SCENARIOS) {
  let stageIndex = 0, resistanceCount = 0;
  const history = [], usedLines = [];
  for (let turn = 0; turn < 5; turn++) {
    const userText = turn === 0 ? "" : REPLIES[lang][turn];
    if (RESIST[turn]) resistanceCount++;
    const body = { scenarioId: id, difficulty: "normal", lang, role: "experiencer", stageIndex, resistanceCount, usedLines, history: history.slice(-24), userText, clientSignals: RESIST[turn] ? ["REFUSED"] : [] };
    const t0 = Date.now();
    const res = await fetch(`${base}/api/turn`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const ms = Date.now() - t0;
    const r = await res.json();
    total++;
    const ok = res.ok && typeof r.say === "string" && r.say.length > 0 && Array.isArray(r.tactics) && r.tactics.every((x) => TACTICS.has(x)) && typeof r.stageIndex === "number";
    if (ok) valid++;
    if (r.mode === "ai") { ai++; lat.push(ms); } else fallbacks[r.fallbackReason || "?"] = (fallbacks[r.fallbackReason || "?"] || 0) + 1;
    console.log(`${id} t${turn} ${r.mode} ${ms}ms stage=${r.stageIndex} tactics=${(r.tactics || []).join("+")} giveUp=${r.scammerGivesUp}\n   ${r.say}`);
    if (userText) history.push({ role: "user", text: userText });
    history.push({ role: "scammer", text: r.say });
    usedLines.push(r.say);
    stageIndex = r.stageIndex;
    if (r.scammerGivesUp) break;
  }
}
lat.sort((a, b) => a - b);
const pct = (p) => (lat.length ? lat[Math.min(lat.length - 1, Math.floor((p / 100) * lat.length))] : NaN);
console.log(`\nvalid ${valid}/${total} · ai ${ai}/${total} · fallbacks ${JSON.stringify(fallbacks)} · p50 ${pct(50)}ms · p95 ${pct(95)}ms`);
