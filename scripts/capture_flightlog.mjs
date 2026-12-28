import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const BASE = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function captureFlightLog(name, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // Skip intro once per visit so we go straight to Home sections
  await page.addInitScript(() => sessionStorage.setItem('nexus_intro_seen', '1'));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const l = document.getElementById('loader');
    return !l || getComputedStyle(l).display === 'none';
  }, { timeout: 15000 });
  await page.waitForTimeout(450);

  // Compute exact ScrollTrigger start/end Y for #flight-log-section
  const range = await page.evaluate(() => {
    const el = document.getElementById('flight-log-section');
    const top = el.getBoundingClientRect().top + window.scrollY;
    const h = el.offsetHeight;
    const start = top - window.innerHeight * 0.65;
    const end = top + h - window.innerHeight * 0.88;
    return { start: Math.max(0, start), end: Math.max(0, end), elTop: top };
  });

  const stops = [0, 0.25, 0.5, 0.75, 1.0];
  for (const pct of stops) {
    const y = Math.round(range.start + (range.end - range.start) * pct);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(650);
    const label = Math.round(pct * 100);
    const outPath = path.join(ARTIFACT_DIR, `flightlog_${name}_${label}.png`);
    await page.screenshot({ path: outPath });
    console.log(`Captured ${outPath} (y=${y})`);
  }

  // Test reverse scroll back to 0%
  await page.evaluate((pos) => window.scrollTo(0, pos), Math.round(range.start));
  await page.waitForTimeout(550);
  const reverseFlyOp = await page.evaluate(() => getComputedStyle(document.getElementById('fl-drone-fly')).opacity);
  console.log(`${name} reverse-to-0% flyOpacity=${reverseFlyOp} errors:`, errors);

  // Also test clicking /events page
  await page.goto(`${BASE}#/events`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `page_events_${name}.png`) });
  await context.close();
}

await captureFlightLog('1440', 1440, 900);
await captureFlightLog('390', 390, 844);
await browser.close();
