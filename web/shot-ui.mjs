import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://localhost:3103";
const OUT = "public/screens/v3";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function shot(page, name, { full = false, hideNav = false } = {}) {
  await page.waitForTimeout(1600);
  if (hideNav) {
    await page.addStyleTag({ content: 'nav[aria-label="Primary"]{display:none!important}' });
  }
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log("shot", name);
}

// Desktop landing
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, deviceScaleFactor: 1 });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/landing-desktop.png` });
  console.log("shot landing-desktop");
  await page.close();
}

const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();

await page.goto(BASE + "/", { waitUntil: "networkidle" });
await shot(page, "landing-mobile", { full: true });

await page.goto(BASE + "/who", { waitUntil: "networkidle" });
await shot(page, "who", { full: true });

await page.getByText("Sam Okafor").click();
await page.waitForURL("**/app");
await page.waitForTimeout(1200);
await shot(page, "home-sam");

await page.getByRole("tab", { name: "Card" }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT}/home-sam-card.png` });
console.log("shot home-sam-card");

await page.locator('nav[aria-label="Primary"] button[aria-label="Spend"]').click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT}/spend-sheet.png` });
console.log("shot spend-sheet");

await page.goto(BASE + "/app", { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await shot(page, "home-sam-long", { full: true, hideNav: true });

await page.goto(BASE + "/app/activity", { waitUntil: "networkidle" });
await page.waitForTimeout(2200);
await shot(page, "activity");
await shot(page, "activity-long", { full: true, hideNav: true });

await page.getByRole("tab", { name: "Income" }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/activity-income.png` });
console.log("shot activity-income");

await page.goto(BASE + "/app/rules", { waitUntil: "networkidle" });
await shot(page, "rules", { full: true });

for (const [name, person] of [
  ["ava", "Ava Chen"],
  ["jordan", "Jordan Lee"],
  ["mateo", "Mateo Ruiz"],
]) {
  await page.goto(BASE + "/who", { waitUntil: "networkidle" });
  await page.getByText(person).click();
  await page.waitForURL("**/app");
  await page.waitForTimeout(900);
  await shot(page, `home-${name}`);
}

await page.goto(BASE + "/payday", { waitUntil: "networkidle" });
await shot(page, "payday", { full: true });

await page.goto(
  BASE + "/approve/0x36516fd41f31d690395de6f75de08bffc49079e9ddfbe696adabb345f04dbb70",
  { waitUntil: "networkidle" },
);
await shot(page, "approve", { full: true });

await browser.close();
console.log("done");
