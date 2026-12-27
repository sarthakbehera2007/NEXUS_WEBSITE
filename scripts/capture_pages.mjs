import { chromium } from 'playwright';
import path from 'node:path';

const ARTIFACT_DIR = 'C:/Users/ASUS/.gemini/antigravity/brain/4d58a737-6385-423c-a633-ea44988151d2';
const BASE = 'http://localhost:5173/';

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function testViewport(name, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // Skip intro on direct Home sub-section check by setting sessionStorage after initial load
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const l = document.getElementById('loader');
    return !l || getComputedStyle(l).display === 'none';
  }, { timeout: 20000 });

  // Scroll down past intro into Home sections (Faculty, Team, Drone, Footer)
  await page.evaluate(() => {
    document.getElementById('faculty-section')?.scrollIntoView();
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `page_home_faculty_${name}.png`) });

  await page.evaluate(() => {
    document.getElementById('team-preview-section')?.scrollIntoView();
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `page_home_team_${name}.png`) });

  await page.evaluate(() => {
    document.getElementById('site-footer')?.scrollIntoView();
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `page_home_footer_${name}.png`) });

  // Separate pages: Team, Achievements, Gallery, Contact
  for (const route of ['team', 'achievements', 'gallery', 'contact']) {
    await page.goto(`${BASE}#/${route}`, { waitUntil: 'load' });
    await page.waitForTimeout(550);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `page_${route}_${name}.png`) });
  }

  console.log(`${name} errors:`, errors);
  await context.close();
}

await testViewport('1440', 1440, 900);
await testViewport('390', 390, 844);
await browser.close();
