const fs = require('fs');
const path = require('path');
const { chromium } = require('/opt/homebrew/lib/node_modules/openclaw/node_modules/playwright-core');

const OUT_DIR = '/Users/mitchellclarke/.openclaw/workspaces/iid/investigations/2026-11-19-auto-image-form-audit';
const SCREENSHOT_DIR = path.join(OUT_DIR, 'screenshots_v2');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const URLS = [
  // Egg Harbor
  { location: 'Egg Harbor', service: 'Paint Protection Film', url: 'https://eggharbor.autoimage.com/ppf-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Truck Accessories', url: 'https://eggharbor.autoimage.com/auto-truck-accessories-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Wheels and Tires', url: 'https://eggharbor.autoimage.com/wheels-and-tires-free-quote-egg-harbor' },
  { location: 'Egg Harbor', service: 'Window Tint', url: 'https://eggharbor.autoimage.com/tint-free-quote-egg-harbor' },
  // Brick
  { location: 'Brick', service: 'Window Tint', url: 'https://quote.autoimage.com/tint-free-quote-bricktown1' },
  { location: 'Brick', service: 'Paint Protection Film', url: 'https://quote.autoimage.com/ppf-free-quote-brick1' },
  { location: 'Brick', service: 'Truck Accessories', url: 'https://quote.autoimage.com/truck-accessories-free-quote-bricktown1' },
  { location: 'Brick', service: 'Wheels and Tires', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-bricktown1' },
  { location: 'Brick', service: 'Auto Detailing', url: 'https://quote.autoimage.com/auto-detailing-free-quote-bricktown1' },
  { location: 'Brick', service: 'Remote Starter', url: 'https://quote.autoimage.com/rs-free-quote-bricktown1' },
  { location: 'Brick', service: 'Car Audio', url: 'https://quote.autoimage.com/car-audio-free-quote-bricktown1' },
  // Sea Girt
  { location: 'Sea Girt', service: 'Window Tint', url: 'https://quote.autoimage.com/tint-free-quote-sea-girt1' },
  { location: 'Sea Girt', service: 'Paint Protection Film', url: 'https://quote.autoimage.com/ppf-free-quote-sea-girt1' },
  { location: 'Sea Girt', service: 'Ceramic Coating', url: 'https://quote.autoimage.com/ceramic-coating-free-quote-pm-sea-girt1' },
  { location: 'Sea Girt', service: 'Auto Detailing', url: 'https://quote.autoimage.com/auto-detailing-free-quote-sea-girt1' },
  // East Brunswick
  { location: 'East Brunswick', service: 'Window Tint', url: 'https://quote.autoimage.com/tint-free-quote-brunswick-v2-159805' },
  { location: 'East Brunswick', service: 'Paint Protection Film', url: 'https://quote.autoimage.com/ppf-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Wheels and Tires', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Auto Detailing', url: 'https://quote.autoimage.com/auto-detailing-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Remote Starter', url: 'https://quote.autoimage.com/rs-free-quote-brunswick1' },
  { location: 'East Brunswick', service: 'Car Audio', url: 'https://quote.autoimage.com/car-audio-free-quote-brunswick1' },
  // Tinton Falls
  { location: 'Tinton Falls', service: 'Wheels and Tires', url: 'https://quote.autoimage.com/wheels-and-tires-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Truck Accessories', url: 'https://quote.autoimage.com/truck-accessories-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Window Tint', url: 'https://quote.autoimage.com/tint-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Paint Protection Film', url: 'https://quote.autoimage.com/ppf-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Car Audio', url: 'https://quote.autoimage.com/car-audio-free-quote-tinton-falls1' },
  { location: 'Tinton Falls', service: 'Auto Detailing', url: 'https://quote.autoimage.com/auto-detailing-free-quote-tinton-falls1' },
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

async function fillAndSubmit(frame, root) {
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
    if (hint.includes('select an option')) continue;

    let val = '2022 Honda Civic (IID Test)';
    if (meta.type === 'email' || hint.includes('email')) val = 'iid-test-audit@adaptingsocial.com';
    else if (meta.type === 'tel' || hint.includes('phone')) val = '7325550199';
    else if (hint.includes('first') && hint.includes('name')) val = 'Test';
    else if (hint.includes('last') && hint.includes('name')) val = 'IIDAudit';
    else if (hint.includes('full name') || hint.trim() === 'name' || hint.includes('your name')) val = 'Test IIDAudit';
    else if (hint.includes('zip') || hint.includes('postal')) val = '08723';
    else if (hint.includes('year') && !hint.includes('make') && !hint.includes('model')) val = '2022';
    else if (hint.includes('make') && !hint.includes('model')) val = 'Honda';
    else if (hint.includes('model') && !hint.includes('make')) val = 'Civic';

    await inp.click({ timeout: 3000 }).catch(() => {});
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
      await ms.click({ timeout: 3000 });
      await frame.waitForTimeout(300);
      const opt = ms.locator('.multiselect__option:not(.multiselect__option--disabled)').first();
      if (await opt.isVisible().catch(() => false)) {
        const txt = (await opt.innerText().catch(() => '')).trim();
        await opt.click({ timeout: 3000 });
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

  // 6. Click visible submit button
  const btns = root.locator('button[type="submit"], input[type="submit"], button.ghl-submit-btn');
  const btnCount = await btns.count();
  for (let i = 0; i < btnCount; i++) {
    const btn = btns.nth(i);
    if (await btn.isVisible().catch(() => false)) {
      const txt = (await btn.innerText().catch(() => 'Submit')).trim();
      await btn.scrollIntoViewIfNeeded().catch(() => {});
      await frame.waitForTimeout(400);
      await btn.click({ timeout: 5000 });
      return { submitted: true, btnText: txt, filledCount: filled.length };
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

  try {
    let resp = null;
    try {
      resp = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    } catch {
      resp = await page.goto(item.url, { waitUntil: 'commit', timeout: 20000 });
    }
    result.initialStatus = resp ? resp.status() : null;
    await page.waitForTimeout(result.initialStatus && result.initialStatus >= 400 ? 1000 : 4000);
    result.initialTitle = await page.title().catch(() => '');
    result.gtmOnLanding = extractGtmIds(gtmBefore).join(', ');

    if (result.initialStatus && result.initialStatus >= 400) {
      result.notes = `Landing page returned HTTP ${result.initialStatus} (${result.initialTitle})`;
      const shot = path.join(SCREENSHOT_DIR, `${String(index + 1).padStart(2, '0')}-${slugify(item.location)}-${slugify(item.service)}.png`);
      await page.screenshot({ path: shot }).catch(() => {});
      result.screenshot = shot;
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

    const sub = await fillAndSubmit(found.frame, found.root);
    if (!sub.submitted) {
      result.notes = sub.error || 'Could not click submit button';
    } else {
      try {
        await page.waitForURL(u => u.toString() !== preUrl, { timeout: 20000 });
      } catch {
        // no redirect within 20s
      }
      await page.waitForTimeout(4000);

      result.ghlSubmitStatus = ghlSubmitStatus || 'No /forms/submit POST';
      result.ghlContactId = ghlContactId;
      result.finalUrl = page.url();
      result.finalStatus = navRespStatus ? String(navRespStatus) : '';
      result.finalTitle = await page.title().catch(() => '');
      result.redirected = result.finalUrl !== preUrl ? 'Yes' : 'No';
      result.gtmOnThankYou = extractGtmIds(gtmAfter).join(', ');

      // Also inspect script tags on thank-you page if gtmAfter missed cached scripts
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
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: false,
    args: ['--disable-blink-features=AutomationControlled', '--window-position=-2400,-2400']
  });

  const results = [];
  for (let i = 0; i < URLS.length; i++) {
    const r = await testOne(browser, URLS[i], i);
    results.push(r);
    console.log(
      `[${String(r.idx).padStart(2, '0')}/27] ${r.status} | ${r.location} - ${r.service} | init:${r.initialStatus} | GHL:${r.ghlSubmitStatus || '-'} | TY:${r.thankYouReached} | final:${r.finalUrl || 'N/A'} | GTM_TY:${r.gtmOnThankYou || '-'} | AdsConv:${r.googleAdsConvFired} (${r.adsConvDetails || '-'}) | ${r.notes}`
    );
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT_DIR, 'results_v2.json'), JSON.stringify(results, null, 2));
  console.log('\nSaved results_v2.json');
})();
