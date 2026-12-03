const fs = require('fs');
const path = require('path');
const { chromium } = require('/opt/homebrew/lib/node_modules/openclaw/node_modules/playwright-core');

const OUT_DIR = '/Users/mitchellclarke/.openclaw/workspaces/iid/investigations/2026-11-19-auto-image-form-audit';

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

function parseNuxt(html) {
  const m = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { return null; }
}

function resolveVal(data, val) {
  return typeof val === 'number' && val >= 0 && val < data.length ? data[val] : val;
}

function extractGhlMeta(html) {
  const data = parseNuxt(html);
  const out = {
    locationId: '',
    funnelId: '',
    funnelNextStep: '',
    formActionType: '',
    formRedirectUrl: '',
    formThankyouText: '',
    iframeUrls: [],
    gtmIds: [],
  };

  // GTM container IDs in raw HTML
  const gtmMatches = [...html.matchAll(/GTM-[A-Z0-9]+/g)].map(m => m[0]);
  out.gtmIds = [...new Set(gtmMatches)];

  // Embedded GHL form iframes
  const iframes = [...html.matchAll(/https:\/\/(?:api\.leadconnectorhq\.com|link\.msgsndr\.com)\/widget\/form\/([A-Za-z0-9]+)/g)].map(m => m[0]);
  out.iframeUrls = [...new Set(iframes)];

  if (!data) return out;

  for (let i = 0; i < data.length; i++) {
    const v = data[i];
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    if ('funnelNextStep' in v && 'locationId' in v) {
      out.locationId = String(resolveVal(data, v.locationId) || '');
      out.funnelId = String(resolveVal(data, v.funnelId) || '');
      out.funnelNextStep = String(resolveVal(data, v.funnelNextStep) || '');
    }
    if ('actionType' in v && 'redirectUrl' in v) {
      const at = String(resolveVal(data, v.actionType) ?? '');
      const ru = String(resolveVal(data, v.redirectUrl) || '');
      const tt = String(resolveVal(data, v.thankyouText) || '');
      if (at || ru) {
        out.formActionType = at;
        out.formRedirectUrl = ru;
        out.formThankyouText = tt ? tt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) : '';
      }
    }
  }
  return out;
}

async function checkThankYouInBrowser(browser, tyUrl) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const gtmIds = new Set();
  const adsConvPings = [];

  page.on('request', req => {
    const u = req.url();
    const gm = u.match(/id=(GTM-[A-Z0-9]+|AW-[0-9]+|G-[A-Z0-9]+)/);
    if (gm) gtmIds.add(gm[1]);
    if (
      u.includes('googleadservices.com/pagead/conversion') ||
      u.includes('google.com/pagead/conversion') ||
      u.includes('doubleclick.net/pagead/conversion') ||
      (u.includes('/ccm/collect') && u.includes('en=conversion')) ||
      (u.includes('pagead/conversion/') && !u.includes('viewthroughconversion'))
    ) {
      adsConvPings.push(u);
    }
  });

  let status = null;
  let finalUrl = tyUrl;
  let title = '';
  try {
    const resp = await page.goto(tyUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
    status = resp ? resp.status() : null;
    await page.waitForTimeout(3000);
    finalUrl = page.url();
    title = await page.title().catch(() => '');
  } catch (e) {
    title = 'ERR: ' + e.message.slice(0, 80);
  } finally {
    await context.close();
  }

  const labels = [...new Set(adsConvPings.map(u => {
    const idM = u.match(/conversion\/(\d+)/) || u.match(/tid=(AW-\d+)/);
    const lblM = u.match(/label=([^&]+)/);
    return `${idM ? idM[1] : 'conv'}${lblM ? '/' + lblM[1] : ''}`;
  }))];

  return {
    status,
    finalUrl,
    title,
    gtmIds: [...gtmIds].join(', '),
    adsConvFired: adsConvPings.length > 0 ? 'Yes' : 'No',
    adsConvLabels: labels.join(', ')
  };
}

(async () => {
  const results = [];
  const tyCache = new Map();

  // Step 1: Fast HTTP + Nuxt config inspection for all 47 URLs
  for (let i = 0; i < URLS.length; i++) {
    const item = URLS[i];
    const row = {
      idx: i + 1,
      location: item.location,
      service: item.service,
      list: item.list,
      url: item.url,
      status: 'FAIL',
      landingHttp: null,
      landingGtm: '',
      formType: '',
      pageLocationId: '',
      formLocationId: '',
      locationMismatch: 'No',
      actionType: '',
      effectiveThankYouUrl: '',
      funnelNextStep: '',
      thankYouHttp: '',
      thankYouTitle: '',
      thankYouGtm: '',
      adsConvFired: 'No',
      adsConvLabels: '',
      notes: ''
    };

    try {
      const r = await fetch(item.url, { redirect: 'follow' });
      row.landingHttp = r.status;
      if (r.status >= 400) {
        row.status = 'FAIL (404 Landing Page)';
        row.notes = `Landing page returns HTTP ${r.status} (Page Not Found)`;
        results.push(row);
        continue;
      }
      const html = await r.text();
      const pageMeta = extractGhlMeta(html);
      row.landingGtm = pageMeta.gtmIds.join(', ');
      row.pageLocationId = pageMeta.locationId;
      row.funnelNextStep = pageMeta.funnelNextStep;

      if (pageMeta.iframeUrls.length > 0) {
        row.formType = `Iframe (${pageMeta.iframeUrls[0].split('/').pop()})`;
        // Fetch iframe form config
        try {
          const ir = await fetch(pageMeta.iframeUrls[0]);
          const ihtml = await ir.text();
          const imeta = extractGhlMeta(ihtml);
          row.formLocationId = imeta.locationId;
          row.actionType = imeta.formActionType;
          if (row.pageLocationId && row.formLocationId && row.pageLocationId !== row.formLocationId) {
            row.locationMismatch = 'YES';
          }
          if (imeta.formActionType === '1' && imeta.formRedirectUrl) {
            row.effectiveThankYouUrl = imeta.formRedirectUrl;
          } else if (imeta.formRedirectUrl) {
            row.effectiveThankYouUrl = imeta.formRedirectUrl;
          } else {
            row.notes = `Iframe form has actionType=${imeta.formActionType || 'none'} with NO redirectUrl (shows inline message only: "${imeta.formThankyouText.slice(0, 60)}")`;
          }
        } catch (e) {
          row.notes = `Could not fetch iframe form: ${e.message.slice(0, 80)}`;
        }
      } else {
        row.formType = 'Native GHL Form';
        row.formLocationId = pageMeta.locationId;
        row.actionType = pageMeta.formActionType;
        if (pageMeta.formActionType === '1' && pageMeta.formRedirectUrl) {
          row.effectiveThankYouUrl = pageMeta.formRedirectUrl;
        } else if (pageMeta.funnelNextStep) {
          row.effectiveThankYouUrl = new URL(pageMeta.funnelNextStep, item.url).toString();
        } else if (pageMeta.formRedirectUrl) {
          row.effectiveThankYouUrl = pageMeta.formRedirectUrl;
        } else {
          row.notes = `Native form has NO redirectUrl and NO funnelNextStep (actionType=${pageMeta.formActionType})`;
        }
      }
    } catch (e) {
      row.notes = `Fetch error: ${e.message.slice(0, 100)}`;
    }
    results.push(row);
  }

  // Step 2: Test every unique Effective Thank-You URL in headless Chrome for HTTP status, GTM, and Google Ads Conversion Tag firing!
  const uniqueTyUrls = [...new Set(results.map(r => r.effectiveThankYouUrl).filter(Boolean))];
  console.log(`Testing ${uniqueTyUrls.length} unique Thank-You URLs in headless Chrome...`);

  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });

  // Run in batches of 4
  for (let i = 0; i < uniqueTyUrls.length; i += 4) {
    const batch = uniqueTyUrls.slice(i, i + 4);
    const batchRes = await Promise.all(batch.map(u => checkThankYouInBrowser(browser, u)));
    batch.forEach((u, idx) => tyCache.set(u, batchRes[idx]));
  }
  await browser.close();

  // Step 3: Merge & score
  for (const r of results) {
    if (r.landingHttp >= 400) continue;
    if (!r.effectiveThankYouUrl) {
      r.status = 'FAIL (No Redirect)';
      continue;
    }
    const ty = tyCache.get(r.effectiveThankYouUrl);
    if (!ty) continue;
    r.thankYouHttp = ty.status ? String(ty.status) : 'ERR';
    r.thankYouTitle = ty.title;
    r.thankYouGtm = ty.gtmIds;
    r.adsConvFired = ty.adsConvFired;
    r.adsConvLabels = ty.adsConvLabels;

    const tyIs404 = (ty.status && ty.status >= 400) || (ty.title || '').toLowerCase().includes('404');
    const tyUrlL = r.effectiveThankYouUrl.toLowerCase();
    const locKey = r.location.toLowerCase().split(' ')[0]; // egg, brick, sea, east, tinton
    let wrongLocRedirect = false;
    if (r.location === 'Brick' && (tyUrlL.includes('brunswick') || tyUrlL.includes('egg-harbor') || tyUrlL.includes('tinton') || tyUrlL.includes('sea-girt'))) wrongLocRedirect = true;
    if (r.location === 'Sea Girt' && (tyUrlL.includes('brunswick') || tyUrlL.includes('egg-harbor') || tyUrlL.includes('tinton') || tyUrlL.includes('brick'))) wrongLocRedirect = true;
    if (r.location === 'Tinton Falls' && (tyUrlL.includes('brunswick') || tyUrlL.includes('egg-harbor') || tyUrlL.includes('brick') || tyUrlL.includes('sea-girt'))) wrongLocRedirect = true;
    if (r.location === 'Egg Harbor' && (tyUrlL.includes('brunswick') || tyUrlL.includes('brick') || tyUrlL.includes('tinton') || tyUrlL.includes('sea-girt'))) wrongLocRedirect = true;
    if (r.location === 'East Brunswick' && (tyUrlL.includes('egg-harbor') || tyUrlL.includes('brick') || tyUrlL.includes('tinton') || tyUrlL.includes('sea-girt'))) wrongLocRedirect = true;

    const notes = [];
    if (tyIs404) {
      r.status = 'FAIL (404 Thank-You Page)';
      notes.push(`Redirects to broken Thank-You URL (HTTP ${ty.status})`);
    } else if (r.adsConvFired !== 'Yes') {
      r.status = 'WARN (Thank-You OK, No Ads Conv Tag)';
      notes.push('Thank-You page loads (HTTP 200) but NO Google Ads conversion tag fired on load');
    } else if (wrongLocRedirect || r.locationMismatch === 'YES') {
      r.status = 'WARN (Cross-Location Routing)';
      notes.push('Thank-You loads & Ads Conv fires, BUT cross-location routing detected');
    } else {
      r.status = 'PASS';
      notes.push('Landing 200 -> Thank-You 200 -> Google Ads conversion tag fires');
    }

    if (wrongLocRedirect) notes.push(`Redirect URL points to WRONG location (${r.effectiveThankYouUrl})`);
    if (r.locationMismatch === 'YES') notes.push(`Iframe form GHL locationId (${r.formLocationId}) != page locationId (${r.pageLocationId})`);
    if (r.funnelNextStep && !r.effectiveThankYouUrl.endsWith(r.funnelNextStep)) {
      notes.push(`Iframe redirect overrides funnelNextStep (${r.funnelNextStep})`);
    }
    r.notes = notes.join('; ');
  }

  fs.writeFileSync(path.join(OUT_DIR, 'audit_all_47.json'), JSON.stringify(results, null, 2));

  // Print summary table
  for (const r of results) {
    console.log(
      `[${String(r.idx).padStart(2,'0')}/47] ${r.status.padEnd(36)} | ${r.location.padEnd(14)} | ${r.service.padEnd(33)} | LP:${r.landingHttp} | TY:${r.thankYouHttp || '-'} | AdsConv:${r.adsConvFired} | ${r.effectiveThankYouUrl || 'NONE'} | ${r.notes}`
    );
  }
})();
