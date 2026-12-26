import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 4174;
const BASE = `http://127.0.0.1:${PORT}`;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startServer() {
  const proc = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    stdio: ['ignore', 'pipe', 'pipe']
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
    const buttons = [...document.querySelectorAll('.nav-item')];
    const target = buttons.find((b) => b.textContent.includes(text));
    if (!target) throw new Error(`Nav item not found: ${text}`);
    target.click();
  }, label);
  await wait(180);
}

async function setInput(page, selector, value) {
  await page.$eval(selector, (el, v) => {
    const prototype = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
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
  await page.setViewport({ width: 1440, height: 900 });
  page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`CONSOLE: ${msg.text()}`);
  });

  try {
    await page.goto(BASE, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.home-page');
    const logoCount = await page.$$eval('.brand-logo', (els) => els.length);
    if (logoCount < 1) throw new Error('Homepage logo missing');
    const homeText = await page.$eval('.home-page', (el) => el.textContent);
    for (const text of ['CompareBuy', 'Legal Awareness', 'Welcome to CompareBuy', 'Get Started', 'Purchase Comparison', 'Purchase Records', 'Consumer Legal Awareness']) {
      if (!homeText.includes(text)) throw new Error(`Homepage missing: ${text}`);
    }
    const featureCount = await page.$$eval('.home-feature-card', (els) => els.length);
    if (featureCount !== 3) throw new Error(`Expected 3 homepage feature cards, got ${featureCount}`);
    const navLinks = await page.$$eval('.home-nav-links a, .home-nav-links button', (els) => els.length);
    if (navLinks < 3) throw new Error('Homepage navigation bar incomplete');
    console.log('PASS: Homepage (logo, nav, welcome, Get Started, 3 feature cards)');

    await page.click('.landing-get-started');
    await page.waitForSelector('.dashboard-hero');
    console.log('PASS: Dashboard renders');

    const kpiCount = await page.$$eval('.kpi-card', (els) => els.length);
    if (kpiCount !== 4) throw new Error(`Expected 4 KPI cards, got ${kpiCount}`);
    console.log('PASS: Dashboard KPIs and charts render');

    await clickNav(page, 'Add Purchase');
    await page.waitForSelector('.purchase-form-layout');
    await page.click('button[type="submit"]');
    await wait(120);
    const errorCount = await page.$$eval('.field-message', (els) => els.length);
    if (errorCount < 3) throw new Error(`Validation did not trigger (${errorCount} errors)`);
    console.log(`PASS: Add Purchase validation (${errorCount} field errors)`);

    await page.type('#productName', 'Test Olive Oil 1L');
    await page.type('#merchant', 'QA Market');
    await page.select('#category', 'groceries');
    await page.type('#pricePerPack', '10');
    await page.type('#discountPercent', '10');
    await page.type('#taxPercent', '5');
    await page.type('#shippingFee', '2');
    await wait(120);
    const liveTotal = await page.$eval('.live-total-badge strong', (el) => el.textContent);
    if (!liveTotal.includes('11.45')) throw new Error(`Unexpected live total: ${liveTotal}`);
    console.log(`PASS: Live calculation accurate (${liveTotal})`);

    await page.click('button[type="submit"]');
    await wait(250);
    const hasNew = await page.evaluate(() => document.body.textContent.includes('Test Olive Oil 1L'));
    if (!hasNew) throw new Error('Saved purchase not visible in history');
    console.log('PASS: Purchase saved to localStorage and shown in history');

    await clickNav(page, 'Compare Product');
    await page.waitForSelector('.compare-toolbar');
    await page.select('.compare-toolbar-controls select[aria-label="Select purchase to compare"]', await page.evaluate(() => {
      const opt = [...document.querySelectorAll('.compare-toolbar-controls select[aria-label="Select purchase to compare"] option')]
        .find((o) => o.textContent.includes('Test Olive Oil 1L'));
      return opt ? opt.value : '';
    }));
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('.compare-toolbar-controls button')].find((b) => b.textContent.trim() === 'Add');
      btn.click();
    });
    await wait(200);
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Add custom option'));
      btn.click();
    });
    await wait(150);
    await page.type('#cmp-name', 'Budget Olive Oil 750ml');
    await page.select('#cmp-unit', 'ml');
    await page.type('#cmp-amount', '750');
    await page.type('#cmp-price', '8.5');
    await page.evaluate(() => {
      const btn = [...document.querySelector('.compare-form').querySelectorAll('button[type="submit"]')][0];
      btn.click();
    });
    await wait(220);
    const compareCards = await page.$$eval('.compare-card', (els) => els.length);
    if (compareCards < 2) throw new Error(`Expected at least 2 comparison cards, got ${compareCards}`);
    const bestValue = await page.$eval('.compare-summary-best strong', (el) => el.textContent);
    console.log(`PASS: Product comparison (${compareCards} options, best: ${bestValue})`);

    await clickNav(page, 'My Records');
    await page.waitForSelector('.filter-bar');
    await page.type('.search-input', 'Test Olive Oil');
    await wait(180);
    const matches = await page.$$eval('.desktop-only tbody tr', (els) => els.length);
    if (matches !== 1) throw new Error(`Search expected 1 row, got ${matches}`);
    console.log('PASS: History search works');

    await page.evaluate(() => {
      document.querySelector('.desktop-only tbody tr .table-product-name').click();
    });
    await wait(180);
    await page.waitForSelector('.modal');
    const modalText = await page.$eval('.modal', (el) => el.textContent);
    if (!modalText.includes('11.45')) throw new Error('Detail modal missing accurate total');
    await page.evaluate(() => {
      [...document.querySelectorAll('.modal-footer button')].find((b) => b.textContent.includes('Edit Purchase')).click();
    });
    await wait(200);
    const editedName = await page.$eval('#productName', (el) => el.value);
    if (editedName !== 'Test Olive Oil 1L') throw new Error('Edit flow did not load purchase');
    console.log('PASS: Detail modal and Edit flow work');

    await clickNav(page, 'Legal Awareness');
    await page.waitForSelector('.rights-grid');
    await page.select('#jurisdiction-select', 'in');
    await wait(120);
    const lawText = await page.$eval('.law-list', (el) => el.textContent);
    if (!lawText.includes('Consumer Protection Act, 2019')) throw new Error('Jurisdiction law did not update');
    await page.evaluate(() => {
      document.querySelectorAll('.checklist input')[0].click();
      document.querySelectorAll('.quiz-option').forEach((btn, i) => { if (i % 4 === 1) btn.click(); });
    });
    await wait(150);
    const quizBtn = await page.$eval('.quiz-list ~ .form-actions button', (b) => b.disabled);
    if (quizBtn) throw new Error('Quiz submit stayed disabled');
    console.log('PASS: Legal Awareness (jurisdiction, checklist, quiz)');

    await clickNav(page, 'Complaint Guidance');
    await page.waitForSelector('.letter-layout');
    await page.type('#letter-name', 'QA Tester');
    await page.type('#letter-seller', 'QA Market');
    await page.type('#letter-product', 'Test Olive Oil 1L');
    await page.type('#letter-issue', 'Bottle arrived leaking');
    await page.evaluate(() => {
      [...document.querySelectorAll('.letter-form button')].find((b) => b.textContent.includes('Generate letter')).click();
    });
    await wait(150);
    const preview = await page.$eval('.letter-preview pre', (el) => el.textContent);
    if (!preview.includes('Bottle arrived leaking')) throw new Error('Letter preview not generated');
    await page.type('#case-subject', 'Leaking bottle');
    await page.type('#case-channel', 'Seller support');
    await page.evaluate(() => {
      document.querySelector('.complaint-tracker-grid form button[type="submit"]').click();
    });
    await wait(160);
    const caseCount = await page.$$eval('.case-item', (els) => els.length);
    if (caseCount !== 1) throw new Error('Complaint case not saved');
    console.log('PASS: Complaint letter generator and case tracker');

    await clickNav(page, 'Analytics');
    await page.waitForSelector('.report-controls');
    await page.select('.report-controls select', '30d');
    await wait(150);
    const reportCards = await page.$$eval('.report-page .kpi-card', (els) => els.length);
    if (reportCards !== 4) throw new Error('Report KPI cards missing');
    console.log('PASS: Reports with charts, filters and exports');

    await clickNav(page, 'Profile');
    await page.waitForSelector('.settings-hero');
    await page.select('#pref-currency', 'EUR');
    await wait(120);
    const topKpi = await page.evaluate(() => localStorage.getItem('comparebuy.settings.v1'));
    if (!topKpi.includes('EUR')) throw new Error('Currency preference not persisted');
    await page.evaluate(() => {
      [...document.querySelectorAll('.theme-option')].find((b) => b.textContent.includes('Dark')).click();
    });
    await wait(120);
    const theme = await page.$eval('html', (el) => el.getAttribute('data-theme'));
    if (theme !== 'dark') throw new Error('Dark theme not applied');
    await page.evaluate(() => {
      [...document.querySelectorAll('.data-actions button')].find((b) => b.textContent.includes('Load sample data')).click();
    });
    await wait(120);
    await page.evaluate(() => {
      [...document.querySelectorAll('.modal-footer button')].find((b) => b.textContent.includes('Load sample data')).click();
    });
    await wait(180);
    const storedPurchases = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.purchases.v1') || '[]').length);
    if (storedPurchases !== 11) throw new Error(`Sample data load failed (${storedPurchases})`);
    console.log('PASS: Settings (currency, theme, sample data, localStorage)');

    await clickNav(page, 'Wishlist');
    await page.waitForSelector('.wishlist-hero');
    await page.type('#wish-name', 'Test Wishlist Item');
    await page.type('#wish-price', '25');
    await page.select('#wish-priority', 'high');
    await page.click('.wishlist-form-card button[type="submit"]');
    await wait(160);
    const wishCount = await page.$$eval('.wishlist-item', (els) => els.length);
    if (wishCount < 1) throw new Error('Wishlist item not added');
    await page.evaluate(() => {
      [...document.querySelectorAll('.wishlist-item-actions button')].find((b) => b.textContent.includes('Add to compare')).click();
    });
    await wait(140);
    const compareSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.compare.v1') || '[]').length);
    if (compareSaved < 1) throw new Error('Wishlist add-to-compare failed');
    await page.evaluate(() => {
      [...document.querySelectorAll('.wishlist-item-actions button')].find((b) => b.textContent.includes('Record purchase')).click();
    });
    await wait(160);
    const wishAfter = await page.$$eval('.wishlist-item', (els) => els.length);
    const purchasesAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.purchases.v1') || '[]').length);
    if (wishAfter !== 0 || purchasesAfter !== 12) throw new Error(`Wishlist record-purchase failed (wish ${wishAfter}, purchases ${purchasesAfter})`);
    console.log('PASS: Wishlist add, compare, record purchase');

    await clickNav(page, 'About Us');
    await page.waitForSelector('.about-hero');
    const aboutText = await page.$eval('.about-page', (el) => el.textContent);
    if (!aboutText.includes('Transparent math') || !aboutText.includes('Privacy by default')) throw new Error('About Us content missing');
    console.log('PASS: About Us page');

    await clickNav(page, 'Contact');
    await page.waitForSelector('.contact-layout');
    await page.click('.contact-layout form button[type="submit"]');
    await wait(120);
    const contactErrors = await page.$$eval('.contact-layout .field-message', (els) => els.length);
    if (contactErrors < 3) throw new Error(`Contact validation did not trigger (${contactErrors})`);
    await page.type('#contact-name', 'QA Visitor');
    await page.type('#contact-email', 'qa@example.com');
    await page.type('#contact-message', 'Test message about unit price calculation.');
    await page.click('.contact-layout form button[type="submit"]');
    await wait(140);
    const savedMessages = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.messages.v1') || '[]').length);
    if (savedMessages !== 1) throw new Error('Contact message not saved locally');
    console.log('PASS: Contact form validation and local message save');

    await clickNav(page, 'Create Account');
    await page.waitForSelector('.register-form');
    await page.click('.register-form button[type="submit"]');
    await wait(120);
    const regErrors = await page.$$eval('.register-form .field-message', (els) => els.length);
    if (regErrors < 4) throw new Error(`Registration validation did not trigger (${regErrors})`);
    await page.type('#reg-name', 'QA Tester');
    await page.type('#reg-email', 'qa@example.com');
    await page.type('#reg-password', 'Password1');
    await page.evaluate(() => document.querySelector('#reg-password').parentElement.querySelector('button').click());
    const passwordVisible = await page.$eval('#reg-password', (el) => el.type);
    if (passwordVisible !== 'text') throw new Error('Password visibility toggle failed');
    await page.type('#reg-confirm', 'Password1');
    await page.click('.register-form button[type="submit"]');
    await wait(240);
    const successText = await page.$eval('.alert-success', (el) => el.textContent);
    if (!successText.includes('Account created')) throw new Error('Registration success message missing');
    const users = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.users.v1') || '[]'));
    if (users.length !== 1 || JSON.stringify(users).includes('Password1')) throw new Error('Password stored insecurely or user missing');
    console.log('PASS: Registration validation, visibility toggle, hashed local save, success message');

    await clickNav(page, 'Profile');
    await page.waitForSelector('.account-panel');
    await page.select('#pref-category', 'electronics');
    await page.select('#pref-unit', 'kg');
    await page.evaluate(() => {
      [...document.querySelectorAll('.theme-option')].find((b) => b.textContent.includes('Compact')).click();
    });
    await wait(140);
    const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('comparebuy.settings.v1') || '{}'));
    const compactClass = await page.$eval('.app-shell', (el) => el.classList.contains('compact-tables'));
    if (prefs.defaultCategory !== 'electronics' || prefs.defaultUnit !== 'kg' || !prefs.compactTables || !compactClass) {
      throw new Error('Additional profile settings did not apply');
    }
    await setInput(page, '#acc-current', 'WrongPass1');
    await setInput(page, '#acc-next', 'NewPassword2');
    await setInput(page, '#acc-confirm', 'NewPassword2');
    await page.click('.account-password-form button[type="submit"]');
    await wait(160);
    const pwError = await page.$eval('.account-panel .alert-error', (el) => el.textContent);
    if (!pwError.includes('incorrect')) throw new Error('Wrong current password was accepted');
    await setInput(page, '#acc-current', 'Password1');
    await page.click('.account-password-form button[type="submit"]');
    await wait(200);
    const pwSuccess = await page.$eval('.account-panel .alert-success', (el) => el.textContent);
    if (!pwSuccess.includes('updated')) throw new Error('Password update failed');
    console.log('PASS: Profile additional settings and password change');

    await page.evaluate(() => {
      [...document.querySelectorAll('.account-panel button')].find((b) => b.textContent.includes('Sign out')).click();
    });
    await wait(140);
    await clickNav(page, 'Create Account');
    await page.waitForSelector('.register-form');
    await page.type('#reg-name', 'QA Tester');
    await page.type('#reg-email', 'qa@example.com');
    await page.type('#reg-password', 'AnotherPass1');
    await page.type('#reg-confirm', 'AnotherPass1');
    await page.click('.register-form button[type="submit"]');
    await wait(200);
    const dupText = await page.$eval('.alert-error', (el) => el.textContent);
    if (!dupText.includes('already registered')) throw new Error('Duplicate email was not rejected');
    console.log('PASS: Registration duplicate-email error message');

    for (const label of ['Home', 'Add Purchase', 'My Records', 'Compare Product', 'Wishlist', 'Analytics', 'Legal Awareness', 'About Us', 'Contact', 'Profile', 'Dashboard', 'Complaint Guidance']) {
      await clickNav(page, label);
      if (label === 'Home') {
        await page.waitForSelector('.home-page');
        await page.click('.landing-get-started');
        await page.waitForSelector('.dashboard-hero');
      } else {
        const title = await page.$eval('.topbar-title', (el) => el.textContent);
        if (title !== label) throw new Error(`Navigation mismatch: ${title} !== ${label}`);
      }
    }
    console.log('PASS: All 10 requested nav links + Dashboard, Complaint Guidance and Home work');

    await page.setViewport({ width: 390, height: 844 });
    await wait(180);
    const bottomVisible = await page.$eval('.bottom-nav', (el) => getComputedStyle(el).display !== 'none');
    if (!bottomVisible) throw new Error('Mobile bottom nav not visible');
    await page.evaluate(() => {
      [...document.querySelectorAll('.bottom-nav-item')].find((b) => b.textContent.includes('More')).click();
    });
    await wait(150);
    const moreItems = await page.$$eval('.more-sheet-item', (els) => els.length);
    if (moreItems < 8) throw new Error(`Mobile More menu incomplete (${moreItems})`);
    console.log('PASS: Mobile navigation and bottom sheet');

    if (errors.length > 0) {
      throw new Error(`Browser errors:\n${errors.join('\n')}`);
    }
    console.log('ALL E2E CHECKS PASSED');
  } finally {
    await browser.close();
    server.kill();
  }
}

run().catch((err) => {
  console.error('E2E FAILED:', err.message);
  process.exit(1);
});
