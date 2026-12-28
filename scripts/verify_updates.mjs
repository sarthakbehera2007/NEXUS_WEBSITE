import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const BASE = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});

// 1. Load Home (intro plays), skip to footer, then RELOAD
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => {
  const l = document.getElementById('loader');
  return !l || getComputedStyle(l).display === 'none';
}, { timeout: 20000 });

await page.click('#skip-intro-btn');
await page.waitForTimeout(1200);
await page.evaluate(() => document.getElementById('site-footer')?.scrollIntoView());
await page.waitForTimeout(500);
const footerScrollY = await page.evaluate(() => window.scrollY);
console.log('Scrolled to footer scrollY:', footerScrollY);

// RELOAD while at footer
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => {
  const l = document.getElementById('loader');
  return !l || getComputedStyle(l).display === 'none';
}, { timeout: 20000 });
await page.waitForTimeout(500);

const afterReload = await page.evaluate(() => ({
  scrollY: window.scrollY,
  hasIntro: Boolean(document.getElementById('intro-section')),
  hash: window.location.hash
}));
console.log('After reload from footer:', afterReload);
await page.screenshot({ path: path.join(ARTIFACT_DIR, 'upd_after_reload.png') });

// 2. Navigate to Team page, screenshot front & flipped
await page.goto(`${BASE}#/team`, { waitUntil: 'load' });
await page.waitForTimeout(550);
await page.screenshot({ path: path.join(ARTIFACT_DIR, 'upd_team_front.png'), fullPage: true });
await page.locator('.team-flip-card').first().hover();
await page.waitForTimeout(550);
await page.screenshot({ path: path.join(ARTIFACT_DIR, 'upd_team_flipped.png') });

// 3. Navigate back to Home via navbar -> intro should NOT replay
await page.click('.lipo-cell-link[data-route="home"]');
await page.waitForTimeout(600);
const backToHomeHasIntro = await page.evaluate(() => Boolean(document.getElementById('intro-section')));
console.log('Back to Home from navbar hasIntro (expect false):', backToHomeHasIntro);

// 4. Click footer logo -> intro SHOULD replay
await page.evaluate(() => document.getElementById('site-footer')?.scrollIntoView());
await page.waitForTimeout(300);
await page.click('#footer-logo-link');
await page.waitForTimeout(700);
const logoReplayHasIntro = await page.evaluate(() => Boolean(document.getElementById('intro-section')));
console.log('Click footer logo hasIntro (expect true):', logoReplayHasIntro);

// 5. Achievements page screenshot
await page.goto(`${BASE}#/achievements`, { waitUntil: 'load' });
await page.waitForTimeout(550);
await page.screenshot({ path: path.join(ARTIFACT_DIR, 'upd_achievements.png'), fullPage: true });

console.log('Errors:', errors);
await browser.close();
