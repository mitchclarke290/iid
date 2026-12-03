const fs = require('fs');
const path = require('path');
const { chromium } = require('/opt/homebrew/lib/node_modules/openclaw/node_modules/playwright-core');

const OUT_DIR = '/Users/mitchellclarke/.openclaw/workspaces/iid/investigations/2026-11-19-auto-image-form-audit';
const SCREENSHOT_DIR = path.join(OUT_DIR, 'screenshots_v3');
const RESULTS_FILE = path.join(OUT_DIR, 'results_v3.json');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const URLS = [
  // Egg Harbor (6)
  { location: 'Egg Harbor', service: 'Paint Protection Film', list: 'Original', url: 'https://eggharbor.autoimage.com/ppf-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Truck Accessories (auto-truck)', list: 'Original', url: 'https://eggharbor.autoimage.com/auto-truck-accessories-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Truck Accessories', list: 'Added', url: 'https://eggharbor.autoimage.com/truck-accessories-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Wheels and Tires', list: 'Original', url: 'https://eggharbor.autoimage.com/wheels-and-tires-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Window Tint', list: 'Original', url: 'https://eggharbor.autoimage.com/tint-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Remote Starter', list: 'Added', url: 'https://eggharbor.autoimage.com/rs-free-quote-eggharbor' },

  // Brick (13)
  { location: 'Brick', service: 'Window Tint (bricktown1)', list: 'Original', url: 'https://quote.autoimage.com/tint-free-quote-bricktown1' },
  { location: 'Brick', service: 'Window Tint', list: 'Added', url: 'https://quote.autoimage.com/tint-free-quote-bricktown' },
  { location: 'Brick', service: 'Paint Protection Film (brick1)', list: 'Original', url: 'https://quote.autoimage.com/ppf-free-quote-brick1' },
  { location: 'Brick', service: 'Paint Protection Film', list: 'Added', url: 'https://quote.autoimage.com/ppf-free-quote-brick' },
  { location: 'Brick', service: 'Truck Accessories (bricktown1)', list: 'Original', url: 'https://quote.autoimage.com/truck-accessories-free-quote-bricktown1' },
  { location: 'Brick', service: 'Truck Accessories', list: 'Added', url: 'https://quote.autoimage.com/truck-accessories-free-quote-bricktown' },
  { location: 'Brick', service: 'Wheels and Tires (bricktown1)', list: 'Original', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-bricktown1' },
  { location: 'Brick', service: 'Wheels and Tires', list: 'Added', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-bricktown' },
  { location: 'Brick', service: 'Auto Detailing (bricktown1)', list: 'Original', url: 'https://quote.autoimage.com/auto-detailing-free-quote-bricktown1' },
  { location: 'Brick', service: 'Remote Starter (bricktown1)', list: 'Original', url: 'https://quote.autoimage.com/rs-free-quote-bricktown1' },
  { location: 'Brick', service: 'Remote Starter', list: 'Added', url: 'https://quote.autoimage.com/rs-free-quote-bricktown' },
  { location: 'Brick', service: 'Car Audio (bricktown1)', list: 'Original', url: 'https://quote.autoimage.com/car-audio-free-quote-bricktown1' },
  { location: 'Brick', service: 'Car Audio', list: 'Added', url: 'https://quote.autoimage.com/car-audio-free-quote-bricktown' },

  // Sea Girt (6)
  { location: 'Sea Girt', service: 'Window Tint (sea-girt1)', list: 'Original', url: 'https://quote.autoimage.com/tint-free-quote-sea-girt1' },
  { location: 'Sea Girt', service: 'Window Tint', list: 'Added', url: 'https://quote.autoimage.com/tint-free-quote-sea-girt' },
  { location: 'Sea Girt', service: 'Paint Protection Film (sea-girt1)', list: 'Original', url: 'https://quote.autoimage.com/ppf-free-quote-sea-girt1' },
  { location: 'Sea Girt', service: 'Paint Protection Film', list: 'Added', url: 'https://quote.autoimage.com/ppf-free-quote-sea-girt' },
  { location: 'Sea Girt', service: 'Ceramic Coating (sea-girt1)', list: 'Original', url: 'https://quote.autoimage.com/ceramic-coating-free-quote-pm-sea-girt1' },
  { location: 'Sea Girt', service: 'Auto Detailing (sea-girt1)', list: 'Original', url: 'https://quote.autoimage.com/auto-detailing-free-quote-sea-girt1' },

  // East Brunswick (11)
  { location: 'East Brunswick', service: 'Window Tint (v2)', list: 'Original', url: 'https://quote.autoimage.com/tint-free-quote-brunswick-v2-159805' },
  { location: 'East Brunswick', service: 'Window Tint (Multi-Location)', list: 'Added', url: 'https://quote.autoimage.com/tint-free-quote-brunswick-multi-location' },
  { location: 'East Brunswick', service: 'Paint Protection Film (brunswick1)', list: 'Original', url: 'https://quote.autoimage.com/ppf-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Paint Protection Film', list: 'Added', url: 'https://quote.autoimage.com/ppf-free-quote-brunswick' },
  { location: 'East Brunswick', service: 'Wheels and Tires (brunswick1)', list: 'Original', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Auto Detailing (brunswick1)', list: 'Original', url: 'https://quote.autoimage.com/auto-detailing-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Auto Detailing', list: 'Added', url: 'https://quote.autoimage.com/auto-detailing-free-quote-brunswick' },
  { location: 'East Brunswick', service: 'Remote Starter (brunswick1)', list: 'Original', url: 'https://quote.autoimage.com/rs-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Remote Starter', list: 'Added', url: 'https://quote.autoimage.com/rs-free-quote-brunswick' },
  { location: 'East Brunswick', service: 'Car Audio (brunswick1)', list: 'Original', url: 'https://quote.autoimage.com/car-audio-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Car Audio', list: 'Added', url: 'https://quote.autoimage.com/car-audio-free-quote-brunswick' },

  // Tinton Falls (11)
  { location: 'Tinton Falls', service: 'Wheels and Tires (tinton-falls1)', list: 'Original', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Wheels and Tires', list: 'Added', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-tinton-falls' },
  { location: 'Tinton Falls', service: 'Truck Accessories (tinton-falls1)', list: 'Original', url: 'https://quote.autoimage.com/truck-accessories-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Truck Accessories', list: 'Added', url: 'https://quote.autoimage.com/truck-accessories-free-quote-tinton-falls' },
  { location: 'Tinton Falls', service: 'Window Tint (tinton-falls1)', list: 'Original', url: 'https://quote.autoimage.com/tint-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Window Tint', list: 'Added', url: 'https://quote.autoimage.com/tint-free-quote-tinton-falls' },
  { location: 'Tinton Falls', service: 'Paint Protection Film (tinton-falls1)', list: 'Original', url: 'https://quote.autoimage.com/ppf-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Paint Protection Film', list: 'Added', url: 'https://quote.autoimage.com/ppf-free-quote-tinton-falls' },
  { location: 'Tinton Falls', service: 'Car Audio (tinton-falls1)', list: 'Original', url: 'https://quote.autoimage.com/car-audio-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Car Audio', list: 'Added', url: 'https://quote.autoimage.com/car-audio-free-quote-tinton-falls' },
  { location: 'Tinton Falls', service: 'Auto Detailing (tinton-falls1)', list: 'Original', url: 'https://quote.autoimage.com/auto-detailing-free-quote-tinton-falls1' },
];

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function extractGtmIds(urls) {
  const ids = new Set();
  for (const u of urls) {
    const m = u.match(/id=(GTM-[A-Z0-9]+|AW-[0-9]+|G-[A-Z0-9]+)/);
    if (m) ids.add(m[1]);
  }
  return [...ids];
}

async function findVisibleForm(page) {
  for (const f of page.frames()) {
    if (f.url().includes('youtube.com') || f.url().includes('cloudflare.com')) continue;
    const candidates = f.locator('#_builder-form, form');
    const count = await candidates.count().catch(() => 0);
    for (let i = 0; i < count; i++) {
      const c = candidates.nth(i);
      const vis = await c.isVisible().catch(() => false);
      if (!vis) continue;
      const inputCnt = await c.locator('input:not([type="hidden"])').count().catch(() => 0);
      const btnCnt = await c.locator('button[type="submit"], input[type="submit"], button.ghl-submit-btn').count().catch(() => 0);
      if (inputCnt >= 2 && btnCnt >= 1) {
        return { frame: f, root: c, isIframe: f !== page.mainFrame(), frameUrl: f.url() };
      }
    }
  }
  return null;
}

async function fillAndSubmit(frame, root, index) {
  const filled = [];

  // 1. Text/tel/email inputs
  const inputs = root.locator('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="file"]):not(.multiselect__input)');
  const cnt = await inputs.count();
  for (let i = 0; i < cnt; i++) {
    const inp = inputs.nth(i);
    if (!(await inp.isVisible().catch(() => false))) continue;
    const meta = await inp.evaluate(el => {
      const wrap = el.closest('.form-field-container, .form-builder--item, .menu-field-wrap');
      const label = wrap?.querySelector('label')?.innerText?.trim() || '';
      return { type: el.type || 'text', name: el.name || '', ph: el.placeholder || '', label, ro: el.readOnly };
    });
    if (meta.ro) continue;
    const hint = `${meta.label} ${meta.ph} ${meta.name} ${meta.type}`.toLowerCase();
    if (hint.includes('select an option') || hint.includes('choose')) continue;

    let val = '2022 Honda Civic (IID Test)';
    if (meta.type === 'email' || hint.includes('email')) val = `iid-test-${String(index + 1).padStart(2, '0')}@adaptingsocial.com`;
    else if (meta.type === 'tel' || hint.includes('phone')) val = '7325551212';
    else if (hint.includes('first') && hint.includes('name')) val = 'Test';
    else if (hint.includes('last') && hint.includes('name')) val = 'IIDAudit';
    else if (hint.includes('full name') || hint.trim() === 'name' || hint.includes('your name')) val = 'Test IIDAudit';
    else if (hint.includes('zip') || hint.includes('postal')) val = '08723';
    else if (hint.includes('year') && !hint.includes('make') && !hint.includes('model')) val = '2022';
    else if (hint.includes('make') && !hint.includes('model')) val = 'Honda';
    else if (hint.includes('model') && !hint.includes('make')) val = 'Civic';

    await inp.click({ timeout: 2500 }).catch(() => {});
    await inp.fill(val).catch(() => {});
    filled.push(`${meta.name || meta.ph}=${val}`);
  }

  // 2. Custom GHL multiselect dropdowns
  const multiselects = root.locator('.multiselect');
  const msCount = await multiselects.count();
  for (let i = 0; i < msCount; i++) {
    const ms = multiselects.nth(i);
    if (!(await ms.isVisible().catch(() => false))) continue;
    try {
      await ms.click({ timeout: 2500 });
      await frame.waitForTimeout(250);
      const opt = ms.locator('.multiselect__option:not(.multiselect__option--disabled)').first();
      if (await opt.isVisible().catch(() => false)) {
        const txt = (await opt.innerText().catch(() => '')).trim();
        await opt.click({ timeout: 2500 });
        filled.push(`dropdown=${txt}`);
      }
    } catch {}
  }

  // 3. Native selects
  const selects = root.locator('select');
  const selCount = await selects.count();
  for (let i = 0; i < selCount; i++) {
    const sel = selects.nth(i);
    if (!(await sel.isVisible().catch(() => false))) continue;
    const opts = await sel.evaluate(el => Array.from(el.options).map(o => o.value).filter(Boolean));
    if (opts.length > 0) {
      await sel.selectOption(opts[0]).catch(() => {});
      filled.push(`select=${opts[0]}`);
    }
  }

  // 4. Textareas
  const tas = root.locator('textarea');
  const taCount = await tas.count();
  for (let i = 0; i < taCount; i++) {
    const ta = tas.nth(i);
    if (!(await ta.isVisible().catch(() => false))) continue;
    await ta.fill('Automated QA form & thank-you page test by IID - please ignore.').catch(() => {});
    filled.push('textarea=ok');
  }

  // 5. Checkboxes & radios
  const cbs = root.locator('input[type="checkbox"], input[type="radio"]');
  const cbCount = await cbs.count();
  const seenGroups = new Set();
  for (let i = 0; i < cbCount; i++) {
    const cb = cbs.nth(i);
    if (!(await cb.isVisible().catch(() => false))) continue;
    const name = (await cb.getAttribute('name').catch(() => '')) || `idx_${i}`;
    const id = (await cb.getAttribute('id').catch(() => '')) || '';
    const isTerms = name.toLowerCase().includes('terms') || id.toLowerCase().includes('terms') || name.toLowerCase().includes('consent');
    if (isTerms || !seenGroups.has(name)) {
      seenGroups.add(name);
      await cb.check({ force: true }).catch(async () => {
        await cb.click({ force: true }).catch(() => {});
      });
    }
  }

  // 6. Verify inputs weren't wiped by late Vue hydration; if wiped, re-fill once!
  const firstEmail = root.locator('input[type="email"], input[name="email"]').first();
  if (await firstEmail.count() > 0 && await firstEmail.isVisible().catch(() => false)) {
    await frame.waitForTimeout(500);
    const curVal = await firstEmail.inputValue().catch(() => '');
    if (!curVal) {
      // Vue hydrated late and wiped SSR inputs — re-fill all inputs & terms!
      for (let i = 0; i < cnt; i++) {
        const inp = inputs.nth(i);
        if (!(await inp.isVisible().catch(() => false))) continue;
        const meta = await inp.evaluate(el => {
          const wrap = el.closest('.form-field-container, .form-builder--item, .menu-field-wrap');
          const label = wrap?.querySelector('label')?.innerText?.trim() || '';
          return { type: el.type || 'text', name: el.name || '', ph: el.placeholder || '', label, ro: el.readOnly };
        });
        if (meta.ro) continue;
        const hint = `${meta.label} ${meta.ph} ${meta.name} ${meta.type}`.toLowerCase();
        if (hint.includes('select an option') || hint.includes('choose')) continue;
        let val = '2022 Honda Civic (IID Test)';
        if (meta.type === 'email' || hint.includes('email')) val = `iid-test-${String(index + 1).padStart(2, '0')}@adaptingsocial.com`;
        else if (meta.type === 'tel' || hint.includes('phone')) val = '7325551212';
        else if (hint.includes('first') && hint.includes('name')) val = 'Test';
        else if (hint.includes('last') && hint.includes('name')) val = 'IIDAudit';
        else if (hint.includes('full name') || hint.trim() === 'name' || hint.includes('your name')) val = 'Test IIDAudit';
        else if (hint.includes('zip') || hint.includes('postal')) val = '08723';
        await inp.fill(val).catch(() => {});
      }
      for (let i = 0; i < cbCount; i++) {
        const cb = cbs.nth(i);
        if (!(await cb.isVisible().catch(() => false))) continue;
        const name = (await cb.getAttribute('name').catch(() => '')) || `idx_${i}`;
        const id = (await cb.getAttribute('id').catch(() => '')) || '';
        const isTerms = name.toLowerCase().includes('terms') || id.toLowerCase().includes('terms') || name.toLowerCase().includes('consent');
        if (isTerms) await cb.check({ force: true }).catch(() => {});
      }
      await frame.waitForTimeout(300);
    }
  }

  // 7. Wait 1.5s for Cloudflare Turnstile token, then click visible submit button
  await frame.waitForTimeout(1500);
  const btns = root.locator('button[type="submit"], input[type="submit"], button.ghl-submit-btn');
  const btnCount = await btns.count();
  for (let i = 0; i < btnCount; i++) {
    const btn = btns.nth(i);
    if (await btn.isVisible().catch(() => false)) {
      const txt = (await btn.innerText().catch(() => 'Submit')).trim();
      await btn.scrollIntoViewIfNeeded().catch(() => {});
      await frame.waitForTimeout(300);
      await btn.click({ timeout: 5000 });
      return { submitted: true, btnText: txt, filledCount: filled.length, btn };
    }
  }
  return { submitted: false, error: 'No visible submit button found' };
}

async function testOne(browser, item, index) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });

  const gtmBefore = [];
  const gtmAfter = [];
  const adsConvPings = [];
  let ghlSubmitStatus = '';
  let ghlContactId = '';
  let ghlSubmitError = '';
  let submittedPhase = false;
  let navRespStatus = null;

  page.on('request', req => {
    const u = req.url();
    if (!submittedPhase) {
      if (u.includes('googletagmanager.com/gtm.js') || u.includes('googletagmanager.com/gtag/js')) {
        gtmBefore.push(u);
      }
    } else {
      if (u.includes('googletagmanager.com/gtm.js') || u.includes('googletagmanager.com/gtag/js')) {
        gtmAfter.push(u);
      }
      if (
        u.includes('googleadservices.com/pagead/conversion') ||
        u.includes('google.com/pagead/conversion') ||
        u.includes('doubleclick.net/pagead/conversion') ||
        (u.includes('/ccm/collect') && u.includes('en=conversion')) ||
        (u.includes('pagead/conversion/') && !u.includes('viewthroughconversion'))
      ) {
        adsConvPings.push(u);
      }
    }
  });

  page.on('response', async res => {
    const u = res.url();
    if (submittedPhase && res.request().isNavigationRequest() && res.frame() === page.mainFrame()) {
      navRespStatus = res.status();
    }
    if (submittedPhase && res.request().method() === 'POST' && u.includes('/forms/submit')) {
      ghlSubmitStatus = String(res.status());
      try {
        const txt = await res.text();
        const json = JSON.parse(txt);
        if (json.contactId) ghlContactId = json.contactId;
        if (json.status === false || json.error || json.message) {
          ghlSubmitError = (json.error || json.message || '').toString().slice(0, 120);
        }
      } catch {}
    }
  });

  const result = {
    idx: index + 1,
    location: item.location,
    service: item.service,
    list: item.list,
    url: item.url,
    status: 'FAIL',
    initialStatus: null,
    initialTitle: '',
    formLocation: '',
    ghlSubmitStatus: '',
    ghlContactId: '',
    redirected: 'No',
    thankYouReached: 'No',
    finalUrl: '',
    finalStatus: '',
    finalTitle: '',
    gtmOnLanding: '',
    gtmOnThankYou: '',
    googleAdsConvFired: 'No',
    adsConvDetails: '',
    notes: '',
    screenshot: ''
  };

  // Fast HTTP pre-check for pure 404s so we don't waste browser cycles
  try {
    const pre = await fetch(item.url, { redirect: 'follow' });
    if (pre.status >= 400) {
      result.initialStatus = pre.status;
      result.initialTitle = `${pre.status} - Page Not Found`;
      result.notes = `Landing page returned HTTP ${pre.status} (Page Not Found)`;
      await context.close();
      return result;
    }
  } catch {}

  try {
    let resp = null;
    try {
      resp = await page.goto(item.url, { waitUntil: 'load', timeout: 15000 });
    } catch {
      try {
        resp = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      } catch {
        resp = await page.goto(item.url, { waitUntil: 'commit', timeout: 10000 });
      }
    }
    result.initialStatus = resp ? resp.status() : null;
    // Wait for GHL Vue form to fully hydrate
    await page.waitForTimeout(2500);
    result.initialTitle = await page.title().catch(() => '');
    result.gtmOnLanding = extractGtmIds(gtmBefore).join(', ');

    if (result.initialStatus && result.initialStatus >= 400) {
      result.notes = `Landing page returned HTTP ${result.initialStatus} (${result.initialTitle})`;
      await context.close();
      return result;
    }

    const found = await findVisibleForm(page);
    if (!found) {
      result.notes = 'No visible form found on landing page (main frame or iframes)';
      const shot = path.join(SCREENSHOT_DIR, `${String(index + 1).padStart(2, '0')}-${slugify(item.location)}-${slugify(item.service)}.png`);
      await page.screenshot({ path: shot }).catch(() => {});
      result.screenshot = shot;
      await context.close();
      return result;
    }

    result.formLocation = found.isIframe ? `Iframe (${found.frameUrl.slice(0, 60)})` : 'Main Page';
    const preUrl = page.url();
    submittedPhase = true;

    const sub = await fillAndSubmit(found.frame, found.root, index);
    if (!sub.submitted) {
      result.notes = sub.error || 'Could not click submit button';
    } else {
      try {
        await page.waitForURL(u => u.toString() !== preUrl, { timeout: 11000 });
      } catch {}

      // If Cloudflare Turnstile wasn't ready (GHL 429: No tokens provided), wait 3.5s and retry submit once
      if (page.url() === preUrl && ghlSubmitStatus === '429') {
        ghlSubmitStatus = '';
        ghlSubmitError = '';
        await page.waitForTimeout(3500);
        await sub.btn.click({ timeout: 4000 }).catch(() => {});
        try {
          await page.waitForURL(u => u.toString() !== preUrl, { timeout: 11000 });
        } catch {}
      }
      await page.waitForTimeout(2500);

      result.ghlSubmitStatus = ghlSubmitStatus || 'No /forms/submit POST';
      result.ghlContactId = ghlContactId;
      result.finalUrl = page.url();
      result.finalStatus = navRespStatus ? String(navRespStatus) : '';
      result.finalTitle = await page.title().catch(() => '');
      result.redirected = result.finalUrl !== preUrl ? 'Yes' : 'No';
      result.gtmOnThankYou = extractGtmIds(gtmAfter).join(', ');

      if (!result.gtmOnThankYou && result.redirected === 'Yes') {
        const domGtm = await page.evaluate(() =>
          Array.from(document.querySelectorAll('script')).map(s => s.src || '').filter(s => s.includes('googletagmanager.com'))
        ).catch(() => []);
        result.gtmOnThankYou = extractGtmIds(domGtm).join(', ');
      }

      const bodyText = await page.evaluate(() => (document.body?.innerText || '').trim().slice(0, 500)).catch(() => '');
      const urlL = result.finalUrl.toLowerCase();
      const titleL = result.finalTitle.toLowerCase();
      const bodyL = bodyText.toLowerCase();

      const isFinal404 = (navRespStatus && navRespStatus >= 400) || titleL.includes('404') || bodyL.includes('page not found');
      const looksThankYou = urlL.includes('thank') || urlL.includes('confirm') || urlL.includes('success') || titleL.includes('thank') || bodyL.includes('thank you');

      if (result.redirected === 'Yes' && !isFinal404 && looksThankYou) {
        result.thankYouReached = 'Yes';
        result.status = 'PASS';
      } else if (result.redirected === 'Yes' && isFinal404) {
        result.thankYouReached = 'No';
        result.notes = `Redirected to broken Thank-You page (HTTP ${navRespStatus || '404'}): ${result.finalUrl}`;
      } else if (result.redirected === 'No' && bodyL.includes('thank you')) {
        result.thankYouReached = 'No';
        result.notes = 'Inline confirmation shown; NO redirect to thank-you URL';
      } else if (result.redirected === 'No') {
        result.thankYouReached = 'No';
        result.notes = `No redirect after submit (GHL status: ${result.ghlSubmitStatus}${ghlSubmitError ? ', err: ' + ghlSubmitError : ''})`;
      } else {
        result.thankYouReached = 'No';
        result.notes = `Redirected to unexpected page: ${result.finalUrl} (${result.finalTitle})`;
      }

      if (adsConvPings.length > 0) {
        result.googleAdsConvFired = 'Yes';
        const labels = [...new Set(adsConvPings.map(u => {
          const idM = u.match(/conversion\/(\d+)/) || u.match(/tid=(AW-\d+)/);
          const lblM = u.match(/label=([^&]+)/);
          return `${idM ? idM[1] : 'conv'}${lblM ? '/' + lblM[1] : ''}`;
        }))];
        result.adsConvDetails = labels.join(', ');
      }

      if (result.status === 'PASS' && !result.notes) {
        result.notes = `OK — submitted (GHL ${result.ghlSubmitStatus}) & redirected to Thank-You page`;
      }
    }

    const shot = path.join(SCREENSHOT_DIR, `${String(index + 1).padStart(2, '0')}-${slugify(item.location)}-${slugify(item.service)}.png`);
    await page.screenshot({ path: shot }).catch(() => {});
    result.screenshot = shot;
  } catch (err) {
    result.notes = `Exception: ${err.message.slice(0, 180)}`;
  } finally {
    await context.close();
  }

  return result;
}

(async () => {
  const start = parseInt(process.argv[2] || '0', 10);
  const end = parseInt(process.argv[3] || String(URLS.length), 10);

  let existing = [];
  if (fs.existsSync(RESULTS_FILE)) {
    try { existing = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8')); } catch {}
  }
  const byIdx = new Map(existing.map(r => [r.idx, r]));

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-position=-2400,-2400']
  });

  for (let i = start; i < Math.min(end, URLS.length); i++) {
    const prev = byIdx.get(i + 1);
    if (prev && prev.status === 'PASS') {
      console.log(`[${String(prev.idx).padStart(2, '0')}/${URLS.length}] SKIP (already PASS) | ${prev.location} - ${prev.service} -> ${prev.finalUrl}`);
      continue;
    }
    const r = await testOne(browser, URLS[i], i);
    byIdx.set(r.idx, r);
    const ordered = [...byIdx.values()].sort((a, b) => a.idx - b.idx);
    fs.writeFileSync(RESULTS_FILE, JSON.stringify(ordered, null, 2));
    console.log(
      `[${String(r.idx).padStart(2, '0')}/${URLS.length}] ${r.status} | ${r.location} - ${r.service} | init:${r.initialStatus} | GHL:${r.ghlSubmitStatus || '-'} | TY:${r.thankYouReached} | final:${r.finalUrl || 'N/A'} | GTM_TY:${r.gtmOnThankYou || '-'} | AdsConv:${r.googleAdsConvFired} (${r.adsConvDetails || '-'}) | ${r.notes}`
    );
  }

  await browser.close();
  console.log(`Batch ${start}-${end} complete.`);
})();
