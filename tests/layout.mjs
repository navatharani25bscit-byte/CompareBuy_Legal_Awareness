import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 4176;
const BASE = `http://127.0.0.1:${PORT}`;

function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function startServer() {
  const proc = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 40; i += 1) {
    try { const res = await fetch(BASE); if (res.ok) return proc; } catch { await wait(250); }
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
  await wait(150);
}

async function run() {
  const server = await startServer();
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  try {
    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewport({ width, height: 900 });
      await page.goto(BASE, { waitUntil: 'networkidle0' });
      await page.waitForSelector('.home-page');
      const homeAudit = await page.evaluate(() => {
        const rect = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
        };
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          nav: rect('.home-nav'),
          hero: rect('.home-hero-copy'),
          card: rect('.home-feature-card'),
          cta: rect('.landing-get-started')
        };
      });
      if (homeAudit.scrollWidth > homeAudit.innerWidth + 2) throw new Error(`Homepage horizontal overflow at ${width}px: ${homeAudit.scrollWidth} > ${homeAudit.innerWidth}`);
      if (!homeAudit.nav || homeAudit.nav.w < 100) throw new Error(`Homepage nav collapsed at ${width}px`);
      if (!homeAudit.hero || homeAudit.hero.w < 100) throw new Error(`Homepage hero collapsed at ${width}px`);
      if (!homeAudit.card || homeAudit.card.w < 100) throw new Error(`Homepage feature card collapsed at ${width}px`);
      if (!homeAudit.cta || homeAudit.cta.w < 80) throw new Error(`Homepage CTA collapsed at ${width}px`);
      console.log(`PASS: Homepage layout audit at ${width}px`);
      await page.click('.landing-get-started');
      await page.waitForSelector('.dashboard-hero');
      const audit = await page.evaluate(() => {
        const rect = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
        };
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          sidebar: rect('.sidebar'),
          main: rect('.app-main'),
          topbar: rect('.topbar'),
          content: rect('.app-content'),
          bottomNav: rect('.bottom-nav'),
          kpi: rect('.kpi-card'),
          lineChart: rect('.line-chart svg'),
          donut: rect('.donut-chart svg'),
          quick: rect('.quick-action')
        };
      });
      if (audit.scrollWidth > audit.innerWidth + 2) throw new Error(`Horizontal overflow at ${width}px: ${audit.scrollWidth} > ${audit.innerWidth}`);
      if (audit.kpi.w < 100 || audit.kpi.h < 60) throw new Error(`KPI card collapsed at ${width}px`);
      if (audit.lineChart.w < 100 || audit.donut.w < 100) throw new Error(`Chart collapsed at ${width}px`);
      if (audit.quick.w < 100) throw new Error(`Quick action collapsed at ${width}px`);
      if (width >= 901 && audit.sidebar.x !== 0) throw new Error(`Sidebar not docked at ${width}px`);
      if (width >= 901 && audit.main.x < audit.sidebar.w - 1) throw new Error(`Main overlaps sidebar at ${width}px`);
      if (width < 901 && audit.bottomNav.h < 40) throw new Error(`Bottom nav missing at ${width}px`);
      console.log(`PASS: Layout audit at ${width}px`);

      for (const [label, selector] of [['Wishlist', '.wishlist-hero'], ['Contact', '.contact-hero'], ['About Us', '.about-hero'], ['Create Account', '.register-shell']]) {
        await clickNav(page, label);
        await page.waitForSelector(selector);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
        const elemWidth = await page.$eval(selector, (el) => Math.round(el.getBoundingClientRect().width));
        if (overflow || elemWidth < 100) throw new Error(`${label} layout issue at ${width}px (width ${elemWidth}, overflow ${overflow})`);
      }
      console.log(`PASS: New pages layout audit at ${width}px`);
    }
    console.log('ALL LAYOUT AUDITS PASSED');
  } finally {
    await browser.close();
    server.kill();
  }
}

run().catch((err) => { console.error('LAYOUT AUDIT FAILED:', err.message); process.exit(1); });
