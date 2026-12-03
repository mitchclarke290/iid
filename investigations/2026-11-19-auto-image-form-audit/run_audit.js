const fs = require('fs');
const path = require('path');
const { chromium } = require('/opt/homebrew/lib/node_modules/openclaw/node_modules/playwright-core');

const OUT_DIR = '/Users/mitchellclarke/.openclaw/workspaces/iid/investigations/2026-11-19-auto-image-form-audit';
const SCREENSHOT_DIR = path.join(OUT_DIR, 'screenshots');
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

async function fillAndSubmitForm(frame) {
  const formLoc = frame.locator('#_builder-form').first();
  const hasBuilder = await formLoc.count() > 0;
  const root = hasBuilder ? formLoc : frame.locator('form').first();
  if (await root.count() === 0) {
    return { found: false };
  }

  const filledFields = [];

  // 1. Handle text / email / tel / number inputs (excluding multiselect search inputs)
  const inputs = root.locator('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="file"]):not(.multiselect__input)');
  const inputCount = await inputs.count();
  for (let i = 0; i < inputCount; i++) {
    const inp = inputs.nth(i);
    if (!(await inp.isVisible().catch(() => false))) continue;
    const meta = await inp.evaluate(el => {
      const wrap = el.closest('.form-field-container, .form-builder--item, .menu-field-wrap');
      const label = wrap?.querySelector('label')?.innerText?.trim() || '';
      return {
        type: el.type || 'text',
        name: el.name || '',
        placeholder: el.placeholder || '',
        label,
        readOnly: el.readOnly
      };
    });
    if (meta.readOnly) continue;
    const hint = `${meta.label} ${meta.placeholder} ${meta.name}`.toLowerCase();
    let val = '2022 Honda Civic (IID Test)';
    if (meta.type === 'email' || hint.includes('email')) {
      val = 'iid-test-audit@adaptingsocial.com';
    } else if (meta.type === 'tel' || hint.includes('phone')) {
      val = '7325550199';
    } else if (hint.includes('first') && hint.includes('name')) {
      val = 'Test';
    } else if (hint.includes('last') && hint.includes('name')) {
      val = 'IIDAudit';
    } else if (hint.includes('full name') || hint === 'name' || hint.includes('your name')) {
      val = 'Test IIDAudit';
    } else if (hint.includes('zip') || hint.includes('postal')) {
      val = '08723';
    } else if (hint.includes('year') && !hint.includes('make') && !hint.includes('model')) {
      val = '2022';
    } else if (hint.includes('make') && !hint.includes('model')) {
      val = 'Honda';
    } else if (hint.includes('model') && !hint.includes('make')) {
      val = 'Civic';
    } else if (hint.includes('select')) {
      // might be a custom dropdown input
      continue;
    }
    await inp.fill(val).catch(() => {});
    filledFields.push(`${meta.label || meta.placeholder || meta.name}=${val}`);
  }

  // 2. Handle GHL Vue multiselect / custom dropdowns
  const multiselects = root.locator('.multiselect');
  const msCount = await multiselects.count();
  for (let i = 0; i < msCount; i++) {
    const ms = multiselects.nth(i);
    if (!(await ms.isVisible().catch(() => false))) continue;
    try {
      await ms.click({ timeout: 3000 });
      await frame.waitForTimeout(300);
      const firstOpt = ms.locator('.multiselect__option:not(.multiselect__option--disabled)').first();
      if (await firstOpt.isVisible().catch(() => false)) {
        const optText = (await firstOpt.innerText().catch(() => '')).trim();
        await firstOpt.click({ timeout: 3000 });
        filledFields.push(`dropdown=${optText}`);
      }
    } catch (e) {
      // ignore if dropdown couldn't open
    }
  }

  // 3. Handle native <select>
  const selects = root.locator('select');
  const selCount = await selects.count();
  for (let i = 0; i < selCount; i++) {
    const sel = selects.nth(i);
    if (!(await sel.isVisible().catch(() => false))) continue;
    const opts = await sel.evaluate(el => Array.from(el.options).map(o => ({ val: o.value, text: o.text })).filter(o => o.val));
    if (opts.length > 0) {
      await sel.selectOption(opts[0].val).catch(() => {});
      filledFields.push(`select=${opts[0].text}`);
    }
  }

  // 4. Handle textareas
  const textareas = root.locator('textarea');
  const taCount = await textareas.count();
  for (let i = 0; i < taCount; i++) {
    const ta = textareas.nth(i);
    if (!(await ta.isVisible().catch(() => false))) continue;
    await ta.fill('Automated QA form & thank-you page test by IID - please ignore.').catch(() => {});
    filledFields.push('textarea=filled');
  }

  // 5. Handle checkboxes & radios
  // Check ALL terms_and_conditions checkboxes, and check the first option of each other checkbox/radio group
  const cbMeta = await root.evaluate(el => {
    const cbs = Array.from(el.querySelectorAll('input[type="checkbox"], input[type="radio"]'));
    return cbs.map((c, idx) => ({
      idx,
      id: c.id || '',
      name: c.name || '',
      type: c.type,
      checked: c.checked,
      visible: c.offsetParent !== null
    }));
  });
  const seenGroups = new Set();
  const allCbLoc = root.locator('input[type="checkbox"], input[type="radio"]');
  for (const cb of cbMeta) {
    if (!cb.visible) continue;
    const isTerms = cb.name.toLowerCase().includes('terms') || cb.id.toLowerCase().includes('terms') || cb.name.toLowerCase().includes('consent');
    if (isTerms || !seenGroups.has(cb.name || `idx_${cb.idx}`)) {
      seenGroups.add(cb.name || `idx_${cb.idx}`);
      if (!cb.checked) {
        await allCbLoc.nth(cb.idx).check({ force: true }).catch(async () => {
          await allCbLoc.nth(cb.idx).click({ force: true }).catch(() => {});
        });
        filledFields.push(`check:${cb.id || cb.name}`);
      }
    }
  }

  // 6. Find submit button inside form
  const submitBtn = root.locator('button[type="submit"], input[type="submit"], button.ghl-submit-btn').first();
  if (await submitBtn.count() === 0) {
    return { found: true, submitted: false, error: 'No submit button found inside form', filledFields };
  }
  const btnText = (await submitBtn.innerText().catch(() => 'Submit')).trim();
  await submitBtn.scrollIntoViewIfNeeded().catch(() => {});
  await submitBtn.click({ timeout: 5000 });
  return { found: true, submitted: true, btnText, filledFields };
}

async function testOne(browser, item, index) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const formApiResponses = [];
  const gtmRequestsBefore = [];
  const convRequestsAfter = [];
  let submittedPhase = false;

  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text().slice(0, 200));
  });
  page.on('request', req => {
    const u = req.url();
    if (!submittedPhase) {
      if (u.includes('googletagmanager.com/gtm.js') || u.includes('googletagmanager.com/gtag/js')) {
        gtmRequestsBefore.push(u.split('?')[0] + '?' + (u.split('?')[1] || '').split('&')[0]);
      }
    } else {
      if (
        u.includes('googleadservices.com/pagead/conversion') ||
        u.includes('google.com/pagead/conversion') ||
        u.includes('doubleclick.net/pagead/conversion') ||
        u.includes('doubleclick.net/pagead/viewthroughconversion') ||
        u.includes('analytics.google.com/g/collect') ||
        u.includes('googletagmanager.com/gtm.js')
      ) {
        convRequestsAfter.push(u.slice(0, 180));
      }
    }
  });
  page.on('response', async res => {
    const u = res.url();
    if (
      submittedPhase &&
      (u.includes('leadconnectorhq.com') || u.includes('msgsndr.com') || u.includes('forms/submit') || u.includes('funnel')) &&
      res.request().method() === 'POST'
    ) {
      let bodySnippet = '';
      try {
        bodySnippet = (await res.text()).slice(0, 200);
      } catch {}
      formApiResponses.push({ status: res.status(), url: u.slice(0, 120), body: bodySnippet });
    }
  });

  const result = {
    idx: index + 1,
    location: item.location,
    service: item.service,
    url: item.url,
    initialStatus: null,
    initialTitle: '',
    formFound: false,
    captchaDetected: false,
    submitted: false,
    ghlSubmitStatus: '',
    redirected: false,
    thankYouReached: false,
    finalUrl: '',
    finalTitle: '',
    finalStatus: null,
    gtmOnLanding: '',
    gtmOnThankYou: '',
    googleAdsConvPing: false,
    validationErrors: '',
    notes: '',
    screenshot: ''
  };

  try {
    const resp = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    result.initialStatus = resp ? resp.status() : null;
    await page.waitForTimeout(3500);
    result.initialTitle = await page.title().catch(() => '');
    result.gtmOnLanding = [...new Set(gtmRequestsBefore)].join(' | ');

    if (result.initialStatus && result.initialStatus >= 400) {
      result.notes = `Landing page returned HTTP ${result.initialStatus} (${result.initialTitle})`;
      const shot = path.join(SCREENSHOT_DIR, `${String(index + 1).padStart(2, '0')}-${slugify(item.location)}-${slugify(item.service)}.png`);
      await page.screenshot({ path: shot, fullPage: false }).catch(() => {});
      result.screenshot = shot;
      await context.close();
      return result;
    }

    // Check for CAPTCHA
    const hasCaptcha = await page.evaluate(() => {
      const html = document.documentElement.innerHTML.toLowerCase();
      return html.includes('recaptcha') || html.includes('hcaptcha') || html.includes('cf-turnstile');
    });
    result.captchaDetected = hasCaptcha;

    // Locate frame containing form
    let targetFrame = null;
    for (const f of page.frames()) {
      const cnt = await f.locator('#_builder-form, form input[type="email"], form input[name="email"], form input[name="phone"]').count().catch(() => 0);
      if (cnt > 0) {
        targetFrame = f;
        break;
      }
    }

    if (!targetFrame) {
      result.notes = 'No form found on landing page (main frame or iframes)';
      const shot = path.join(SCREENSHOT_DIR, `${String(index + 1).padStart(2, '0')}-${slugify(item.location)}-${slugify(item.service)}.png`);
      await page.screenshot({ path: shot, fullPage: false }).catch(() => {});
      result.screenshot = shot;
      await context.close();
      return result;
    }

    result.formFound = true;
    const preUrl = page.url();
    submittedPhase = true;

    // Listen for main document navigation response after submit
    let navRespStatus = null;
    page.on('response', r => {
      if (r.request().isNavigationRequest() && r.frame() === page.mainFrame()) {
        navRespStatus = r.status();
      }
    });

    const submitRes = await fillAndSubmitForm(targetFrame);
    result.submitted = !!submitRes.submitted;
    if (!submitRes.submitted) {
      result.notes = submitRes.error || 'Form found but could not submit';
    } else {
      // Wait up to 12 seconds for URL change or thank-you state
      try {
        await page.waitForURL(u => u.toString() !== preUrl, { timeout: 10000 });
      } catch {
        // Did not redirect within 10s
      }
      await page.waitForTimeout(3500);

      result.finalUrl = page.url();
      result.finalTitle = await page.title().catch(() => '');
      result.finalStatus = navRespStatus;
      result.redirected = result.finalUrl !== preUrl;

      // Check GTM on final page
      const finalPageData = await page.evaluate(() => {
        const bodyText = (document.body?.innerText || '').trim();
        const errors = Array.from(document.querySelectorAll('.error, .alert-danger, .ghl-error, [class*="error"]'))
          .map(e => e.innerText?.trim())
          .filter(t => t && t.length > 2 && t.length < 150);
        const gtmScripts = Array.from(document.querySelectorAll('script'))
          .map(s => s.src || '')
          .filter(s => s.includes('googletagmanager.com/gtm.js') || s.includes('googletagmanager.com/gtag/js'));
        const dlEvents = (window.dataLayer || []).filter(x => x && x.event).map(x => x.event);
        return {
          bodySnippet: bodyText.slice(0, 400),
          errors: [...new Set(errors)].slice(0, 5),
          gtmScripts: [...new Set(gtmScripts)],
          dlEvents: [...new Set(dlEvents)]
        };
      }).catch(() => ({ bodySnippet: '', errors: [], gtmScripts: [], dlEvents: [] }));

      result.validationErrors = finalPageData.errors.join(' | ');
      result.gtmOnThankYou = finalPageData.gtmScripts.map(u => u.split('?')[0] + '?' + (u.split('?')[1] || '').split('&')[0]).join(' | ');

      const urlLower = result.finalUrl.toLowerCase();
      const titleLower = result.finalTitle.toLowerCase();
      const bodyLower = finalPageData.bodySnippet.toLowerCase();

      const looksLikeThankYouUrl = urlLower.includes('thank') || urlLower.includes('confirm') || urlLower.includes('success') || urlLower.includes('submitted');
      const looksLikeThankYouContent = bodyLower.includes('thank you') || bodyLower.includes('thanks for') || bodyLower.includes('received your') || titleLower.includes('thank');
      const isFinal404 = (result.finalStatus && result.finalStatus >= 400) || titleLower.includes('404') || bodyLower.includes('page not found');

      if (result.redirected && !isFinal404 && (looksLikeThankYouUrl || looksLikeThankYouContent)) {
        result.thankYouReached = true;
      } else if (!result.redirected && looksLikeThankYouContent) {
        result.thankYouReached = false;
        result.notes = 'Inline confirmation shown, NO redirect to thank-you URL';
      } else if (result.redirected && isFinal404) {
        result.thankYouReached = false;
        result.notes = `Redirected to broken URL (${result.finalStatus || '404'}): ${result.finalUrl}`;
      } else if (!result.redirected) {
        result.thankYouReached = false;
        result.notes = `Stayed on landing page after submit (no redirect).${result.validationErrors ? ' Validation: ' + result.validationErrors : ''}`;
      } else {
        result.thankYouReached = false;
        result.notes = `Redirected to unexpected URL: ${result.finalUrl} (${result.finalTitle})`;
      }

      result.ghlSubmitStatus = formApiResponses.map(r => `${r.status}`).join(', ');
      result.googleAdsConvPing = convRequestsAfter.some(u =>
        u.includes('googleadservices.com/pagead/conversion') ||
        u.includes('google.com/pagead/conversion') ||
        u.includes('doubleclick.net/pagead/conversion')
      );
      if (result.thankYouReached && !result.notes) {
        result.notes = `OK — redirected to ${result.finalUrl}`;
      }
      if (convRequestsAfter.length > 0) {
        result.convRequests = convRequestsAfter;
      }
      result.dlEvents = finalPageData.dlEvents;
    }

    const shot = path.join(SCREENSHOT_DIR, `${String(index + 1).padStart(2, '0')}-${slugify(item.location)}-${slugify(item.service)}.png`);
    await page.screenshot({ path: shot, fullPage: false }).catch(() => {});
    result.screenshot = shot;
  } catch (err) {
    result.notes = `Exception: ${err.message.slice(0, 200)}`;
  } finally {
    await context.close();
  }

  return result;
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });

  const results = [];
  // Run in small batches of 3 to stay polite & fast
  for (let i = 0; i < URLS.length; i += 3) {
    const batch = URLS.slice(i, i + 3);
    const batchResults = await Promise.all(batch.map((item, offset) => testOne(browser, item, i + offset)));
    for (const r of batchResults) {
      results.push(r);
      const statusTag = r.thankYouReached ? 'PASS' : 'FAIL';
      console.log(`[${String(r.idx).padStart(2, '0')}/27] ${statusTag} | ${r.location} - ${r.service} | init:${r.initialStatus} -> final:${r.finalUrl || 'N/A'} | GHL:${r.ghlSubmitStatus || '-'} | AdsConv:${r.googleAdsConvPing} | ${r.notes}`);
    }
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2));
  console.log('\nSaved results.json');
})();
