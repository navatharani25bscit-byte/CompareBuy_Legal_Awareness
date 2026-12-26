import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 4175;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = 'C:\\Users\\nava\\AppData\\Local\\Temp\\opencode';

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startServer() {
  const proc = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore'
  });
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(BASE);
      if (res.ok) return proc;
    } catch {
      await wait(250);
    }
  }
  proc.kill();
  throw new Error('Preview server did not start');
}

async function clickNav(page, label) {
  await page.evaluate((text) => {
    const target = [...document.querySelectorAll('.nav-item')].find((b) => b.textContent.includes(text));
    if (!target) throw new Error(`Nav item not found: ${text}`);
    target.click();
  }, label);
  await wait(160);
}

async function run() {
  const server = await startServer();
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const errors = [];
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}`));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`CONSOLE: ${msg.text()}`); });

  try {
    await page.goto(BASE, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.home-page');
    await page.screenshot({ path: `${OUT}\\00-homepage.png`, fullPage: true });
    await page.click('.landing-get-started');
    await page.waitForSelector('.dashboard-hero');
    await page.screenshot({ path: `${OUT}\\01-dashboard-light.png`, fullPage: true });

    await clickNav(page, 'Compare Product');
    await page.evaluate(() => {
      const select = document.querySelector('.compare-toolbar-controls select[aria-label="Select purchase to compare"]');
      select.value = [...select.options].find((o) => o.textContent.includes('Olive Oil')).value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await wait(100);
    await page.evaluate(() => {
      [...document.querySelectorAll('.compare-toolbar-controls button')].find((b) => b.textContent.trim() === 'Add').click();
      const cat = [...document.querySelectorAll('.compare-toolbar-controls button')].find((b) => b.textContent.includes('Add category'));
      cat.click();
    });
    await wait(220);
    await page.screenshot({ path: `${OUT}\\02-compare.png`, fullPage: true });
    const items = await page.$$eval('.compare-card', (els) => els.length);
    if (items < 2) throw new Error('Category add failed');
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Clear all')).click());
    await wait(120);
    const afterClear = await page.$$eval('.compare-card', (els) => els.length);
    if (afterClear !== 0) throw new Error('Clear all failed');
    console.log('PASS: Compare add from history, add category, clear all');

    await clickNav(page, 'My Records');
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.purchases.v1')).length);
    await page.evaluate(() => document.querySelector('.desktop-only tbody tr .icon-btn[title="Duplicate purchase"]').click());
    await wait(140);
    const afterDup = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.purchases.v1')).length);
    if (afterDup !== before + 1) throw new Error('Duplicate failed');
    await page.evaluate(() => document.querySelector('.desktop-only tbody tr .icon-btn[title="Delete purchase"]').click());
    await wait(140);
    await page.evaluate(() => [...document.querySelectorAll('.modal-footer button')].find((b) => b.textContent.includes('Delete purchase')).click());
    await wait(140);
    const afterDel = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.purchases.v1')).length);
    if (afterDel !== before) throw new Error('Delete confirm failed');
    console.log('PASS: Duplicate and delete confirmation');

    await clickNav(page, 'Legal Awareness');
    await page.screenshot({ path: `${OUT}\\03-legal.png`, fullPage: true });

    await clickNav(page, 'Complaint Guidance');
    await page.type('#case-subject', 'Damaged item case');
    await page.type('#case-channel', 'Support chat');
    await page.evaluate(() => document.querySelector('.complaint-tracker-grid form button[type="submit"]').click());
    await wait(150);
    await page.select('.case-status-select select', 'resolved');
    await wait(120);
    const statusText = await page.$eval('.case-item-footer .badge', (el) => el.textContent.trim());
    if (statusText !== 'Resolved') throw new Error(`Status update failed: ${statusText}`);
    await page.evaluate(() => document.querySelector('.case-item-head .icon-btn-danger').click());
    await wait(120);
    await page.evaluate(() => [...document.querySelectorAll('.modal-footer button')].find((b) => b.textContent.includes('Delete case')).click());
    await wait(120);
    const cases = await page.$$eval('.case-item', (els) => els.length);
    if (cases !== 0) throw new Error('Case delete failed');
    console.log('PASS: Complaint status update and delete');

    await clickNav(page, 'Profile');
    await page.evaluate(() => [...document.querySelectorAll('.theme-option')].find((b) => b.textContent.includes('Dark')).click());
    await wait(140);
    await clickNav(page, 'Dashboard');
    await page.screenshot({ path: `${OUT}\\04-dashboard-dark.png`, fullPage: true });
    console.log('PASS: Dark theme screenshot captured');

    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await wait(180);
    await page.screenshot({ path: `${OUT}\\05-mobile-dashboard.png`, fullPage: true });
    await clickNav(page, 'Add Purchase');
    await page.screenshot({ path: `${OUT}\\06-mobile-add.png`, fullPage: true });
    console.log('PASS: Mobile screenshots captured');

    const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    if (horizontalOverflow) throw new Error('Mobile horizontal overflow detected');
    console.log('PASS: No mobile horizontal overflow');

    if (errors.length > 0) throw new Error(`Browser errors:\n${errors.join('\n')}`);
    console.log('ALL EXTENDED CHECKS PASSED');
  } finally {
    await browser.close();
    server.kill();
  }
}

run().catch((err) => {
  console.error('EXTENDED FAILED:', err.message);
  process.exit(1);
});
