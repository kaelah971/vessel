import { chromium } from "playwright";
const BASE = "https://pot-delta-sooty.vercel.app";
const b = await chromium.launch();
const seats = ["sam", "ava", "jordan", "mateo"];
for (const seat of seats) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const bad = [];
  p.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url().replace(BASE, "")); });
  await p.goto(BASE + "/who", { waitUntil: "domcontentloaded" });
  await p.evaluate(s => localStorage.setItem("vessel.persona", s), seat);
  await p.goto(BASE + "/app", { waitUntil: "networkidle", timeout: 45000 });
  await p.waitForTimeout(2000);
  await p.screenshot({ path: `/tmp/s_${seat}.png` });
  console.log(seat, bad.length ? "BAD: " + bad.join(", ") : "clean");
  await ctx.close();
}
await b.close();
