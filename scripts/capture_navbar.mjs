import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const BASE = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function captureNavbar(name, width, height, clip) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.addInitScript(() => sessionStorage.setItem('nexus_intro_seen', '1'));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const l = document.getElementById('loader');
    return !l || getComputedStyle(l).display === 'none';
  }, { timeout: 15000 });
  await page.waitForTimeout(450);

  const maxScroll = await page.evaluate(() =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  );

  for (const pct of [0.15, 0.5, 0.9]) {
    const y = Math.round(maxScroll * pct);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(200);
    await page.evaluate((pos) => window.scrollTo(0, Math.max(0, pos - 12)), y);
    await page.waitForTimeout(450);
    const label = Math.round(pct * 100);
    const outPath = path.join(ARTIFACT_DIR, `navbar_${name}_${label}.png`);
    await page.screenshot({ path: outPath, clip });
    console.log(`Captured ${outPath} (y=${y})`);
  }

  console.log(`${name} errors:`, errors);
  await context.close();
}

await captureNavbar('desktop', 1440, 900, { x: 340, y: 0, width: 760, height: 110 });
await captureNavbar('phone', 390, 844, { x: 0, y: 0, width: 390, height: 96 });
await browser.close();
