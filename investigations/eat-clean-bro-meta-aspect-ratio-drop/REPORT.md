# Forensic Investigation Report — Eat Clean Bro Meta Multi-Image Ad 1.91:1 Asset Drop

- **Date:** 2026-11-20
- **Account:** Eat Clean Bro (`act_10100936830635952`)
- **Campaign:** `52520945041638` (`AS | ECB | Meta | Purchase | Busy Season - Copy`, status: `PAUSED`)
- **Ad Set:** `52520945031638` (`1. High-Protein Achievers (Interests)`, `is_dynamic_creative: false`)
- **Ad:** `52521174794038` (`Multi-Image`)
- **Original Creative ID:** `2055135131861559`
- **Updated Creative ID:** `1167395139170649`
- **Target Asset:** Local `/Users/mitchellclarke/Documents/Pro Assets/Eat Clean Bro/Nov 2026 _ Holiday_NYE 2/1.91_1/7.jpg` (Meta hash `a3656567919f8725aad682ca33d14b67`, `1200x628`, `1.91:1`), paired visually with `8.jpg_105` (Meta hash `a137f292f9cf0295fe1aa3d60cf4c019`, `1080x1080`, grilled steak with green beans & potato wedges).

---

## Verified Empirical Findings

1. **Architecture & Where the Assets Actually Live:**
   - Ad `52521174794038` uses Meta's **Multi-Media Ad** schema (`AdCreative.media_sourcing_spec.images`), not legacy `asset_feed_spec.asset_customization_rules`.
   - `asset_feed_spec` holds only the copy variations (`5` bodies, `5` titles, `1` description) with `optimization_type: "DEGREES_OF_FREEDOM"`.
   - `media_sourcing_spec.images` contained **51 total entries**:
     - `8` `multi_media` 1:1 base images (`1.jpg_105`, `2.jpg_105`, `3.jpg_105`, `4.jpg_105`, `6.jpg_105`, `7.jpg_105`, `8.jpg_105`, `9.jpg_105`) — all `8/8` `opt_in`.
     - `8` `advertiser_uploaded_variant` `VERTICAL` (`4:5`, `1080x1350`) — all `8/8` `opt_in`.
     - `8` `advertiser_uploaded_variant` `FULLSCREEN_VERTICAL` (`9:16`, `1080x1920`) — all `8/8` `opt_in`.
     - `8` `advertiser_uploaded_variant` `HORIZONTAL` (`1.91:1`, `1200x628`) — **7/8 `opt_in`, and ONLY `a3656567919f8725aad682ca33d14b67` (`7.jpg`) stuck at `"opt_in_status": "opt_out"`.**
     - `19` system-generated `opt_out` entries (`7` `padding`, `11` `recomposition`, `1` `uncrop`).

2. **Revision History Across All 8 UI Publishes (`20:14`–`20:39 UTC`):**
   - `20:14 UTC` (`1642575823912747`) & `20:27 UTC` (`1799191351287805`): Two `HORIZONTAL` variants were `opt_out` (`2418d765cf` / `8.jpg` and `a365656791` / `7.jpg`).
   - `20:32 UTC` (`1000183402612313`): `2418d765cf` (`8.jpg`) transitioned `opt_out` → `opt_in`.
   - `20:35`, `20:36`, `20:37`, `20:38`, `20:39 UTC` (5 consecutive publishes): Ads Manager created 5 new `AdCreative` IDs (`2065244954180228` through `2055135131861559`) with **zero diff** in `media_sourcing_spec.images` — `a365656791` (`7.jpg`) never switched to `opt_in`.

3. **Asset File Integrity (Ruled Out as Cause):**
   - Local `1.91_1/7.jpg`: valid baseline JPEG, `1200x628` (`1.9108:1`), sRGB IEC61966-2.1, 8-bit, 130,514 bytes.
   - Meta `adimages` record for `a3656567919f8725aad682ca33d14b67`: `1200x628`, `status: ACTIVE`, visually verified identical to local `1.91_1/7.jpg` and matching `8.jpg_105`.

4. **API Repair Executed & Verified:**
   - Created Creative `1167395139170649` via `POST /v24.0/act_10100936830635952/adcreatives`, preserving all 51 `media_sourcing_spec.images` entries, copy variations, 15 sitelinks, `format_transformation_spec`, `degrees_of_freedom_spec` (minus deprecated `standard_enhancements` keys rejected by subcode `3858504`), and `url_tags`, flipping ONLY `a3656567919f8725aad682ca33d14b67` from `opt_out` → `opt_in`.
   - Attached Creative `1167395139170649` to Ad `52521174794038` at `21:19:37 UTC`.
   - Meta completed backend processing (`Pending Process` → `Pending Review` at `21:19:56 UTC`, `issues_info: null`).
   - Post-processing readback confirmed **`a3656567919f8725aad682ca33d14b67` STUCK as `"opt_in_status": "opt_in"`** (`8/8` `HORIZONTAL`, `8/8` `VERTICAL`, `8/8` `FULLSCREEN_VERTICAL`, `8/8` `multi_media`), and `DESKTOP_FEED_STANDARD`, `INSTAGRAM_STORY`, and `RIGHT_COLUMN_STANDARD` previews all return `OK`.

5. **Separate Ad Set Placement Discovery:**
   - All 5 Ad Sets in Campaign `52520945041638` (including `52520945031638`) have manual placements set **only** to `facebook_positions: ["story", "facebook_reels"]`, `instagram_positions: ["story", "reels"]`, and `whatsapp_positions: ["status"]`.
   - Zero `1.91:1`-eligible placements (`right_hand_column`, `search`, `feed`, etc.) are currently enabled on these ad sets.

6. **Sibling Ad Status:**
   - `52521186521238` (`Multi-Image - Copy`, creative `1102672779440831`) was duplicated from the broken state and still has `a365656791` (`7.jpg`) as `opt_out` (untouched per scope).
