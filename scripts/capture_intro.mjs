import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const URL = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function captureViewport(name, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();

  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const l = document.getElementById('loader');
    return !l || getComputedStyle(l).display === 'none';
  }, { timeout: 15000 });
  await page.waitForTimeout(400);

  const maxIntroScroll = await page.evaluate(() => {
    const spacer = document.querySelector('.pin-spacer');
    return spacer ? spacer.offsetHeight - window.innerHeight : 6000;
  });

  const stops = [0, 0.2, 0.45, 0.65, 0.8, 1.0];
  for (const pct of stops) {
    const targetY = Math.round(maxIntroScroll * pct);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(550);
    const label = Math.round(pct * 100);
    const outPath = path.join(ARTIFACT_DIR, `intro_${name}_${label}.png`);
    await page.screenshot({ path: outPath });
    console.log(`Captured ${outPath} (scrollY=${targetY})`);
  }

  // Test reverse scroll back to 0%
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(550);
  const navVisAtZero = await page.evaluate(() =>
    document.getElementById('navbar-shell')?.classList.contains('is-visible')
  );
  console.log(`${name} reverse-to-0% navbarVisible:`, navVisAtZero, 'errors:', errors);

  await context.close();
}

await captureViewport('desktop', 1440, 900);
await captureViewport('laptop', 1024, 768);
await captureViewport('phone', 390, 844);
await browser.close();
