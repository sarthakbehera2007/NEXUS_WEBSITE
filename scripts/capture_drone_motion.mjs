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

await page.addInitScript(() => sessionStorage.setItem('nexus_intro_seen', '1'));
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => {
  const l = document.getElementById('loader');
  return !l || getComputedStyle(l).display === 'none';
}, { timeout: 15000 });
await page.waitForTimeout(450);

const range = await page.evaluate(() => {
  const el = document.getElementById('flight-log-section');
  const top = el.getBoundingClientRect().top + window.scrollY;
  const h = el.offsetHeight;
  return {
    start: Math.max(0, top - window.innerHeight * 0.9),
    end: Math.max(0, top + h - window.innerHeight * 0.88)
  };
});

// 1. SLOW SCROLL down across Flight Log (step through smoothly)
for (const pct of [0.12, 0.36, 0.62, 0.82, 1.0]) {
  const y = Math.round(range.start + (range.end - range.start) * pct);
  await page.evaluate((pos) => window.scrollTo(0, pos), y);
  await page.waitForTimeout(750);
  const label = Math.round(pct * 100);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `drone_slow_${label}.png`) });
  const state = await page.evaluate(() => ({
    flyOp: getComputedStyle(document.getElementById('fl-drone-fly')).opacity,
    stillOp: getComputedStyle(document.getElementById('fl-drone-still')).opacity,
    padGlowOp: getComputedStyle(document.getElementById('flight-pad-glow')).opacity,
    statusOp: getComputedStyle(document.getElementById('flight-status')).opacity
  }));
  console.log(`SLOW ${label}%:`, state);
}

// 2. FAST SCROLL jump up to 0.15 then fast jump down to 0.55 then 1.0
await page.evaluate((pos) => window.scrollTo(0, pos), Math.round(range.start + (range.end - range.start) * 0.15));
await page.waitForTimeout(120);
await page.evaluate((pos) => window.scrollTo(0, pos), Math.round(range.start + (range.end - range.start) * 0.55));
await page.waitForTimeout(80);
await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drone_fast_55.png') });
await page.evaluate((pos) => window.scrollTo(0, pos), Math.round(range.end));
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(ARTIFACT_DIR, 'drone_fast_100.png') });

// 3. REVERSE SCROLL back up to 0%
await page.evaluate((pos) => window.scrollTo(0, pos), Math.round(range.start));
await page.waitForTimeout(650);
const rev = await page.evaluate(() => ({
  flyOp: getComputedStyle(document.getElementById('fl-drone-fly')).opacity,
  stillOp: getComputedStyle(document.getElementById('fl-drone-still')).opacity,
  statusOp: getComputedStyle(document.getElementById('flight-status')).opacity
}));
console.log('REVERSE to 0%:', rev, 'errors:', errors);

await browser.close();
