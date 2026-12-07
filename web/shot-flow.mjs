import { chromium } from "playwright";
const BASE = "https://pot-delta-sooty.vercel.app";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const errs = [];
p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 120)); });
await p.goto(BASE + "/who", { waitUntil: "domcontentloaded" });
await p.evaluate(() => localStorage.setItem("vessel.persona", "sam"));
await p.goto(BASE + "/app", { waitUntil: "networkidle" });
await p.waitForTimeout(1500);

// open the spend sheet from the card
await p.getByText("Spend from card", { exact: false }).first().click();
await p.waitForTimeout(1200);
await p.screenshot({ path: "/tmp/f_sheet.png" });
console.log("opened sheet");

// try the over-cap task if it is a button
const names = await p.locator("button").allInnerTexts();
console.log("buttons:", JSON.stringify(names.slice(0, 10)));

// scroll activity to the bottom to check the nav does not hide content
await p.goto(BASE + "/app/activity", { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await p.waitForTimeout(600);
await p.screenshot({ path: "/tmp/f_activity_bottom.png" });
console.log(errs.length ? "console errors: " + errs.join(" | ") : "no console errors");
await b.close();
