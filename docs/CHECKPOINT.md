# GARDAKU landing page — checkpoint

## Stage 1 — Setup ✅ (done)
- Read source of truth `~/workspace/guardian-angel/README.md`; all addresses/hashes/links extracted verbatim.
- Created `docs/` + `docs/assets/`.
- Logo copied: `assets/logo.svg` (from logo-options/svg/hairtrigger-pro-b3-needle.svg).
- Three.js vendored locally: `assets/three.min.js` = three@0.149.0 UMD build from jsDelivr (608 KB, valid `THREE` global). Page will make zero external requests except explorer/GitHub anchor links.
- Next step: write `index.html` (structure + CSS) and `assets/scene.js` (Three.js hero loop), then screenshot-verify at 1440px and 390px.

## Stage 2 — Page + scene written ✅ (done)
- `index.html`: hero (wordmark, promise, chips, 3D stage + live caption line), problem, 4 steps with real numbers (100 / 50 / 500 / 450), proof (3 contract cards + full loop tx hashes with explorer links + final-state stats + Sourcify links), tech strip, video placeholder with `<!-- VIDEO EMBED -->` marker, footer with repo link + HTML comment noting the pre-rename URL.
- `assets/scene.js`: Three.js scene — petrol dial torus + gold needle + tick marks, gold limit ring, cold-vault box with gold edges, 240 flowing gold particles, 90-particle bezier sweep stream. 14s loop: calm → surge (ring flashes, dial shakes) → freeze (dial frosts to ice) → sweep (particles arc to cold vault) → reset. Caption text under the stage follows the phase. IntersectionObserver pauses off-screen; WebGL failure → static logo fallback; prefers-reduced-motion → single static frame.
- Next step: serve locally, screenshot at 1440px and 390px with headless Chromium, view screenshots, grep for "Guardian Angel".

## Stage 3 — Verified ✅ (done)
- Screenshots viewed at 1440px and 390px: 3D canvas renders real WebGL content (petrol dial + gold needle + limit ring + particle river + cold-vault cube), layout clean at both widths, no overflow.
- Two fixes applied after first review: hero horizontal padding (text touched screen edges on mobile) and camera distance tiers in scene.js (dial was clipped on narrow screens). Re-shot and re-viewed — both fixed.
- Grep: "Guardian Angel" = 0 hits in index.html and scene.js (lowercase "guardian-angel" remains only in the footer GitHub URL + its explanatory HTML comment, as instructed).
- Hash audit (script): all 5 loop tx hashes on the page exist verbatim in README.md; no invented/truncated hashes in links.
- External-reference audit: only anchor hrefs to Basescan / Reactscan / Sourcify / GitHub. All scripts, styles, images are local — page works fully offline from docs/.
- Deliverables saved: docs/preview-desktop.png (1440×4800), docs/preview-mobile.png (390×5600).
- NOT done (by design, elle's step): no git commit/push, GitHub Pages not enabled, video embed left as `<!-- VIDEO EMBED -->` placeholder.

## Key facts (verbatim from README)
- GuardianVault (Base Sepolia): 0xAa41E6ef5C0Ed3b6c5175A258774178bF127895f
- GuardianReactive (Lasna): 0x638D26a8da9FD4E68de6c5eaB237A4343f43ec81
- GuardianToken GTT (Base Sepolia): 0x638D26a8da9FD4E68de6c5eaB237A4343f43ec81
- Cap 100 GTT · 50 GTT ignored · 500 GTT breach · 450 GTT swept to cold · loop ≈ 1 minute · frozen vault reverts withdraw with Frozen()
- Loop txs and Sourcify links: copied into index.html directly from README link targets.
