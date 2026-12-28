import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const BASE = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function runViewportQA(name, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.addInitScript(() => sessionStorage.setItem('nexus_intro_seen', '1'));

  // 1. All pages screenshot
  for (const route of ['home', 'team', 'achievements', 'gallery', 'contact', 'events']) {
    await page.goto(`${BASE}#/${route}`, { waitUntil: 'load' });
    await page.waitForFunction(() => {
      const l = document.getElementById('loader');
      return !l || getComputedStyle(l).display === 'none';
    }, { timeout: 15000 });
    await page.waitForTimeout(450);

    if (route === 'home') {
      const totalH = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= totalH; y += Math.round(height * 0.85)) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(100);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
    }

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, `final_${route}_${name}.png`),
      fullPage: route !== 'home'
    });
  }

  // 2. Team card before & during flip (at 1440px)
  if (name === '1440') {
    await page.goto(`${BASE}#/team`, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const firstCard = page.locator('.team-flip-card').first();
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'final_team_before_flip.png') });
    await firstCard.hover();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'final_team_during_flip.png') });

    // 3. Drone at 5 points on Home
    await page.goto(`${BASE}#/home`, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const range = await page.evaluate(() => {
      const el = document.getElementById('flight-log-section');
      const top = el.getBoundingClientRect().top + window.scrollY;
      const h = el.offsetHeight;
      return {
        start: Math.max(0, top - window.innerHeight * 0.55),
        end: Math.max(0, top + h - window.innerHeight * 0.88)
      };
    });

    for (const pct of [0, 0.25, 0.5, 0.75, 1.0]) {
      const y = Math.round(range.start + (range.end - range.start) * pct);
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(650);
      const label = Math.round(pct * 100);
      await page.screenshot({ path: path.join(ARTIFACT_DIR, `final_drone_${label}.png`) });
      const info = await page.evaluate(() => {
        const d = document.getElementById('fl-drone');
        const r = d?.getBoundingClientRect();
        return {
          droneOp: d ? getComputedStyle(d).opacity : null,
          flyOp: getComputedStyle(document.getElementById('fl-drone-fly')).opacity,
          stillOp: getComputedStyle(document.getElementById('fl-drone-still')).opacity,
          top: r ? Math.round(r.top) : null,
          left: r ? Math.round(r.left) : null
        };
      });
      console.log(`DRONE ${label}%:`, info);
    }

    // Reverse scroll to 0%
    await page.evaluate((pos) => window.scrollTo(0, pos), Math.round(range.start));
    await page.waitForTimeout(550);
    const revFly = await page.evaluate(() => getComputedStyle(document.getElementById('fl-drone-fly')).opacity);
    console.log('DRONE reverse-to-0% flyOp:', revFly);

    // Keyboard check on Team flip card
    await page.goto(`${BASE}#/team`, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    await page.locator('.team-flip-card').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const kbFlipped = await page.locator('.team-flip-card').first().evaluate((el) => el.classList.contains('is-flipped'));
    console.log('Keyboard Enter flip:', kbFlipped);
  }

  console.log(`${name} errors:`, errors);
  await context.close();
}

// 4. Reduced motion check
const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const rmPage = await rmCtx.newPage();
await rmPage.addInitScript(() => sessionStorage.setItem('nexus_intro_seen', '1'));
await rmPage.goto(`${BASE}#/home`, { waitUntil: 'load' });
await rmPage.waitForTimeout(450);
const rmStillOp = await rmPage.evaluate(() => getComputedStyle(document.getElementById('fl-drone-still')).opacity);
console.log('Reduced motion drone still opacity:', rmStillOp);
await rmCtx.close();

await runViewportQA('1440', 1440, 900);
await runViewportQA('1024', 1024, 768);
await runViewportQA('390', 390, 844);
await browser.close();
