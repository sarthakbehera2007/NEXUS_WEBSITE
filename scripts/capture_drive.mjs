import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const URL = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function captureDrive(name, width, height) {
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
  }, { timeout: 20000 });
  await page.waitForTimeout(400);

  const maxIntroScroll = await page.evaluate(() => {
    const spacer = document.querySelector('#intro-section')?.closest('.pin-spacer');
    return spacer ? spacer.offsetHeight - window.innerHeight : 6300;
  });

  // 5 key points of Drive scene (0.59 -> 0.76):
  // 0.60: Hold (headlights glowing + shake)
  // 0.63: Squat (1% back upper right, 3px down)
  // 0.675: Launch accelerating + trails + motion blur
  // 0.705: Car crossing the left edge
  // 0.755: Car completely exited & hidden -> straight into NEXUS reveal
  const stops = [
    { p: 0.60, label: '1_hold' },
    { p: 0.63, label: '2_squat' },
    { p: 0.675, label: '3_launch' },
    { p: 0.705, label: '4_crossing_left_edge' },
    { p: 0.755, label: '5_exit_to_reveal' }
  ];

  for (const s of stops) {
    const targetY = Math.round(maxIntroScroll * s.p);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(700);
    const outPath = path.join(ARTIFACT_DIR, `drive_${name}_${s.label}.png`);
    await page.screenshot({ path: outPath });
    const driveState = await page.evaluate(() => {
      const layer = document.getElementById('drive-layer');
      const actor = document.getElementById('drive-car-actor');
      const box = actor ? actor.getBoundingClientRect() : null;
      return {
        layerOpacity: layer ? getComputedStyle(layer).opacity : null,
        actorRight: box ? Math.round(box.right) : null,
        actorLeft: box ? Math.round(box.left) : null
      };
    });
    console.log(`Captured ${outPath} (p=${s.p}, y=${targetY}) state:`, driveState);
  }

  // Test reverse scroll back to 0.59 and 0.0
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(maxIntroScroll * 0.60));
  await page.waitForTimeout(500);
  const reverseHoldOpacity = await page.evaluate(() => getComputedStyle(document.getElementById('drive-layer')).opacity);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  const reverseZeroOpacity = await page.evaluate(() => getComputedStyle(document.getElementById('drive-layer')).opacity);
  console.log(`${name} reverse check -> hold=${reverseHoldOpacity}, zero=${reverseZeroOpacity}, errors:`, errors);

  await context.close();
}

await captureDrive('desktop', 1440, 900);
await browser.close();
