# Ad Platform Best Practices, Documentation & Verified Repairs

Running forensic reference for Meta Ads, Google Ads, GTM, and CRM integrations. Only verified facts from official documentation, SDK schemas, and empirical account cases are recorded here.

---

## Meta Ads (Marketing API v24.0 / v25.0 — Verified 2026-11-20)

### 1. Multi-Media Ads & `media_sourcing_spec` (2026 Architecture)
- **Context:** In March 2026, Meta deprecated the standalone **Flexible Format** entry point in Ads Manager Ad Setup and moved multi-asset / format adaptation into Advantage+ Creative **Multi-Media Ads** and the **Flexible media** toggle under Format display options.
- **Graph API Storage:** Multi-Media Ads created in Ads Manager do **NOT** store their media pool or aspect-ratio variants in `asset_feed_spec.images`, `asset_feed_spec.asset_customization_rules`, or `creative_asset_groups_spec`.
  - `asset_feed_spec` on these ads only holds copy variations (`bodies`, `titles`, `descriptions`) with `optimization_type: "DEGREES_OF_FREEDOM"`.
  - `object_story_spec.link_data.image_hash` only holds a single representative parent image hash (which can rotate across publishes).
  - **All multi-media parent assets and aspect-ratio variants live in `AdCreative.media_sourcing_spec.images` (or `.videos`).**
- **Verified `media_sourcing_spec.images` schema (from Meta `facebook-python-business-sdk` + live v24.0 read/write):**
  - Base 1:1 assets: `{"hash": "<hash>", "source": "multi_media", "opt_in_status": "opt_in"}`
  - Advertiser-uploaded aspect ratio variants: `{"hash": "<hash>", "source": "advertiser_uploaded_variant", "opt_in_status": "opt_in" | "opt_out", "variant_types": ["HORIZONTAL" | "VERTICAL" | "FULLSCREEN_VERTICAL"]}`
    - `HORIZONTAL`: 1.91:1 (e.g., `1200x628`) — used on FB Right Column, FB Search, desktop/landscape placements.
    - `VERTICAL`: 4:5 (e.g., `1080x1350`) — used on Feeds.
    - `FULLSCREEN_VERTICAL`: 9:16 (e.g., `1080x1920`) — used on Stories & Reels.
  - System-generated variants (when Advantage+ image expansion/recomposition is opted out): `source` values `"padding"`, `"recomposition"`, `"uncrop"` with `opt_in_status: "opt_out"`.
- **Important Graph API v24.0 Write Constraints:**
  - `AdCreative` objects are immutable — updating an ad's `media_sourcing_spec` requires creating a new `AdCreative` via `POST /act_<id>/adcreatives` and updating the `Ad` via `POST /<ad_id>` with `creative={"creative_id": "<new_id>"}`.
  - **Error subcode `3858504`:** Reading `degrees_of_freedom_spec.creative_features_spec` returns legacy keys `standard_enhancements`, `standard_enhancements_catalog`, and `advantage_plus_creative`, which Meta rejects on `POST /adcreatives` (`"Including standard enhancements field in creative has been deprecated"`). Strip those deprecated keys while preserving all granular feature opt-in/opt-out flags before creating a replacement creative.
  - **Note on `url` field:** `GET` returns CDN `url` strings on variant items in `media_sourcing_spec.images`; strip `url` on write (Meta stores by `hash`).
  - **CRITICAL — Writing a flat `media_sourcing_spec.images` array WITHOUT `group_id` ungroups all Multi-Media variants in Ads Manager UI (Empirically Verified 2026-11-20):** Meta's `GET` response on Ads-Manager-created Multi-Media creatives omits `group_id` even though Ads Manager tracks parent-to-variant groups internally. Reposting that flat array via `POST /adcreatives` causes Ads Manager to render all 32 `opt_in` images as separate ungrouped items.
  - **Exact accepted optional keys on `media_sourcing_spec.images[]` (Empirically Verified via Graph API v24.0 schema probe):** Only `group_id`, `image_crops`, and `url` are accepted alongside `hash`, `source`, `opt_in_status`, and `variant_types`. All other candidate parent keys (`parent_hash`, `original_hash`, `source_hash`, `source_image_hash`, `parent_image_hash`, `base_image_hash`, `original_media_hash`, `parent_id`, `asset_group_id`, `media_group_id`, `variant_group_id`) return `(#100) Unexpected key`. `group_id` is accepted and persisted on readback on both `multi_media` and `advertiser_uploaded_variant` entries (UI grouping effect via `group_id` requires UI verification on a test ad before mutating production ads).

### 2. Verified Repair Case: Multi-Media `HORIZONTAL` Variant Stuck at `opt_out` After Ads Manager Publish (2026-11-20, Eat Clean Bro)
- **Symptom:** In Ads Manager UI, attaching a valid `1200x628` (`1.91:1`) image under a Multi-Media asset group appeared to save in draft settings, then dropped upon clicking Publish across 5+ consecutive publish attempts.
- **Forensic Diagnosis:**
  - Graph API `media_sourcing_spec.images` showed the `1200x628` image (`a3656567919f8725aad682ca33d14b67`) **was already uploaded and present** in the creative's `media_sourcing_spec.images` as `source: "advertiser_uploaded_variant"`, `variant_types: ["HORIZONTAL"]`, **but stuck at `"opt_in_status": "opt_out"`** across every Ads Manager publish (zero diff in `media_sourcing_spec.images` across 5 consecutive UI publishes).
  - Image file itself was valid (`1200x628`, sRGB JPEG, `status: ACTIVE`), identical in spec to the 7 sibling `HORIZONTAL` images that saved as `opt_in`.
  - Separately, the parent Ad Set was restricted to manual vertical-only placements (`facebook_positions: [story, facebook_reels]`, `instagram_positions: [story, reels]`, `whatsapp_positions: [status]`), meaning `HORIZONTAL` (`1.91:1`) placements (`right_hand_column`, `search`, `feed`) were not active on the ad set.
- **Verified Repair:** Creating a new `AdCreative` via Graph API v24.0 (`POST /act_<id>/adcreatives`) cloning the exact `media_sourcing_spec` with `opt_in_status` flipped from `"opt_out"` → `"opt_in"` (and stripping deprecated `standard_enhancements` keys from `degrees_of_freedom_spec`), then updating the Ad (`POST /<ad_id>`), **persisted cleanly through Meta's `Pending Process` → `Pending Review` compilation** with `8/8` `HORIZONTAL` assets `opt_in` and `issues_info: null`.

### 3. Legacy `asset_feed_spec` PAC vs `DEGREES_OF_FREEDOM`
- In legacy `asset_feed_spec` creatives (e.g., `optimization_type: "PLACEMENT"` with `asset_customization_rules`), Meta maps `1.91:1` (`image_crops["191x100"]`) specifically to `facebook_positions: ["right_hand_column", "search"]`.
- Combining `optimization_type: "DEGREES_OF_FREEDOM"` with manual `asset_customization_rules` in the same `asset_feed_spec` payload via Graph API is unsupported and causes silent stripping or error `#100`.
