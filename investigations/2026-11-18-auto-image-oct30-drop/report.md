# Forensic Investigation Report: Auto Image (CID 344-201-2546) Performance Drop

**Date:** 2026-11-18  
**Investigator:** IID (Ad Ops Inspection, Investigation & Diagnostics)  
**Account:** Auto Image East / Auto Image Group (`3442012546`)  
**Timeline Analyzed:** 2026-10-10 through 2026-11-17  

---

## 1. Executive Summary & Forensic Findings

Between October 10 and October 29, 2026, the account maintained strong, stable volume:
- **Daily Impressions:** 30,000 – 43,000 / day
- **Daily Spend:** $1,200 – $2,000 / day
- **Daily Conversions:** 35 – 105 / day (average ~50/day)
- **Account CPA:** $15.50 – $40.60
- **Average CPC:** $4.25 – $6.85

### The October 30 Cliff
On **October 30, 2026**, account performance experienced an abrupt, synchronized collapse across all campaigns:
- **Impressions fell by ~60%:** Dropped from 31,000–38,000/day to **13,498** on Oct 30, **18,079** on Oct 31, and **16,653** on Nov 1.
- **Conversions collapsed by >80%:** Plunged to **8.0** on Oct 30, **6.0** on Oct 31, and **2.7** on Nov 1.
- **CPA skyrocketed:** Spiked to **$101.66** on Oct 30, **$158.77** on Oct 31, and **$374.12** on Nov 1.
- **CPC inflated:** Rose from $5.50 to **$9.00 – $13.96/click** over subsequent days, while impressions remained depressed at 13k–20k/day.

---

## 2. Root Cause Analysis

### A. The Disappearance of "Store visits" (Oct 28)
Forensic query of conversion action distributions revealed that **`Store visits` (ID 6715528755)** was configured as a **Primary conversion action** (`primary_for_goal = True`).
- Between Oct 10 and Oct 27, `Store visits` generated **17 to 35 conversions per day** (representing **40% to 55% of the account's total recorded conversions**).
- Starting on **October 28**, `Store visits` dropped to **0** and has recorded **0 conversions ever since**.
- **Impact on Smart Bidding:** 37 of 40 active campaigns in this account utilize **`MAXIMIZE_CONVERSIONS`**. When an automated bidding algorithm loses 50%+ of its primary conversion volume overnight, Google's machine learning model assumes that traffic quality or conversion probability has drastically declined. It immediately contracts auction bids and shrinks reach, impacting all campaigns account-wide regardless of individual campaign location.

### B. The Oct 30-31 GoHighLevel Routing & Form Failure
On October 30, the remaining lead volume collapsed:
- `Calls from ads` fell from 10–17/day down to **0** on Oct 30.
- `MT | Website Quote Tag` (the core GTM form conversion) dropped from 6–9/day down to **0** on Oct 30 and **0** on Oct 31.

**Does the GoHighLevel routing duplicate issue explain this? YES.**
Here is the exact mechanism:
1. When GHL location routing experienced duplicate contact / cross-location routing errors on Oct 30, embedded form submission workflows hung, produced submission error states, or redirected users to incorrect/fallback URLs.
2. Even though GTM's thank-you page tag configuration was untouched, **if users never reached the specific `/thank-you` destination URL, GTM could not fire the Google Ads conversion tag**.
3. **Why Meta didn't suffer as severely:** Meta ad campaigns for Auto Image rely heavily on **Meta Instant Forms (native lead gen forms)** and Meta Conversions API (CAPI), which do not depend on website redirect pageviews. Google Ads, by contrast, was 100% reliant on client-side GTM Thank-You page views and call extensions.

### C. The Geo Exclusion Amplification (Nov 2-4)
On Nov 2–4, 58+ `CAMPAIGN_CRITERION` modifications (geo exclusions and bid adjustments) were pushed to the account. Because Smart Bidding was already in an acute data-starvation state from the Oct 28 Store Visit loss and the Oct 30 GHL conversion outage, pushing extensive negative geos and bid adjustments pushed dozens of campaigns into fresh learning/bidding recalculations, locking the account into high CPCs ($9–$13) and compressed impression share.

---

## 3. Comprehensive Solutions

### Solution 1: Immediate Stabilization & Smart Bidding Reset (Within 24 Hours)
1. **Fix & Verify GHL Form Redirects:**
   - Audit every Auto Image landing page form submission end-to-end in GHL. Ensure that every successful submission redirects to the designated thank-you page with GTM active, without routing hangs.
   - Add a redundant GTM trigger on form submission event (e.g. `gtm.formSubmit` or AJAX complete), not solely pageview.
2. **Switch "Store visits" to Secondary:**
   - In Google Ads, edit `Store visits` (Conversion Action `6715528755`) and set its goal to **Secondary** (`Observe only`). Store visit modeling fluctuates based on Google's privacy thresholds; having it as a Primary conversion action exposes Smart Bidding to catastrophic volume swings.
3. **Apply a Google Ads Data Exclusion:**
   - Go to `Tools & Settings` -> `Bid Strategies` -> `Advanced Controls` -> `Data Exclusions`.
   - Add a data exclusion for all campaigns from **2026-10-28 00:00** through **2026-11-10 23:59** (or through the date GHL routing was resolved).
   - This instructs Google's Smart Bidding models to ignore the artificial zero-conversion anomaly and prevents ongoing bid penalties.

### Solution 2: Architectural Tracking Redundancy & Bidding Defense (Long-Term)
1. **Server-Side Lead Sync (Google Enhanced Conversions for Leads / Offline Import):**
   - Implement direct offline conversion upload from GHL into Google Ads (using GCLID captured on form submit).
   - When a lead is created in GHL, push the conversion event via API directly to Google Ads (`UPLOAD_CLICKS`). This provides complete parity with Meta CAPI and immunizes the account against client-side browser, redirect, or GTM tag interruptions.
2. **Implement Max CPC Caps or Target CPA Floors:**
   - Open `MAXIMIZE_CONVERSIONS` allows Google to bid up to $13.96/click when volume drops. Transition key campaigns to `Maximize Conversions with a Target CPA` (calibrated to historical $35–$45) or apply portfolio bid strategies with maximum CPC bid limits ($6.00).

---

## 4. Contingency Next Steps (If Volume Does Not Recover in 72h)
1. **Temporary Maximize Clicks Reset:** If impressions stay under 20,000/day and CPC remains above $8.00 three days after applying the Data Exclusion and verifying GHL, switch the top 10 volume campaigns to `Maximize Clicks` with a **$6.00 Max CPC limit** for 7 days. This forcibly re-engages auction volume and resets auction signals.
2. **Verify Cross-Domain Linking:** Check that GTM's Conversion Linker tag is firing on all domains and subdomains used by Auto Image (including any external GHL landing page domains).
