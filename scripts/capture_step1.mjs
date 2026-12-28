import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const BASE = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function captureAllPages(name, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.addInitScript(() => sessionStorage.setItem('nexus_intro_seen', '1'));

  for (const route of ['home', 'team', 'achievements', 'gallery', 'contact']) {
    await page.goto(`${BASE}#/${route}`, { waitUntil: 'load' });
    await page.waitForFunction(() => {
      const l = document.getElementById('loader');
      return !l || getComputedStyle(l).display === 'none';
    }, { timeout: 15000 });
    await page.waitForTimeout(550);

    // For Home, scroll briefly to trigger ScrollTrigger reveals before fullPage screenshot
    if (route === 'home') {
      const totalH = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= totalH; y += Math.round(height * 0.8)) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(350);
    }

    const outPath = path.join(ARTIFACT_DIR, `step1_${route}_${name}.png`);
    await page.screenshot({ path: outPath, fullPage: true });
    console.log(`Captured ${outPath}`);
  }

  console.log(`${name} errors:`, errors);
  await context.close();
}

await captureAllPages('1440', 1440, 900);
await captureAllPages('390', 390, 844);
await browser.close();
