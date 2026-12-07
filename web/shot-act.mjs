import { chromium } from "playwright";
const BASE = "https://pot-delta-sooty.vercel.app";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
await p.goto(BASE + "/who", { waitUntil: "domcontentloaded" });
await p.evaluate(() => localStorage.setItem("vessel.persona", "sam"));
for (const [path, name] of [["/app/activity","activity"],["/app/rules","rules"]]) {
  await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 45000 });
  await p.waitForTimeout(2000);
  await p.screenshot({ path: `/tmp/s_${name}.png` });
  console.log("shot", name);
}
await b.close();
