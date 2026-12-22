## WHOLE WEBSITE LOCKED by the owner (2026-12-22)

Every file under `src/` and `public/` is locked, except `site-config.ts` (facts stay editable) and the test/trial pages listed below.
Any change to a locked file needs Vishal's explicit approval in the prompt, then `npm run lock:approve`.

### Locked pages (route → file)
- `/` → `src/app/page.tsx`
- `/account` → `src/app/account/page.tsx`
- `/bag` → `src/app/bag/page.tsx`
- `/checkout` → `src/app/checkout/page.tsx`
- `/collections/[slug]` → `src/app/collections/[slug]/page.tsx`
- `/contact` → `src/app/contact/page.tsx`
- `/customisation` → `src/app/customisation/page.tsx`
- `/fabric-care` → `src/app/fabric-care/page.tsx`
- `/faq` → `src/app/faq/page.tsx`
- `/gifting` → `src/app/gifting/page.tsx`
- `/journal` → `src/app/journal/page.tsx`
- `/our-story` → `src/app/our-story/page.tsx`
- `/our-story/family` → `src/app/our-story/family/page.tsx`
- `/our-story/lullabies` → `src/app/our-story/lullabies/page.tsx`
- `/our-story/press` → `src/app/our-story/press/page.tsx`
- `/our-story/work-with-us` → `src/app/our-story/work-with-us/page.tsx`
- `/privacy` → `src/app/privacy/page.tsx`
- `/products/[slug]` → `src/app/products/[slug]/page.tsx`
- `/returns` → `src/app/returns/page.tsx`
- `/returns/start` → `src/app/returns/start/page.tsx`
- `/search` → `src/app/search/page.tsx`
- `/shipping` → `src/app/shipping/page.tsx`
- `/shop` → `src/app/shop/page.tsx`
- `/size-finder` → `src/app/size-finder/page.tsx`
- `/size-guide` → `src/app/size-guide/page.tsx`
- `/terms` → `src/app/terms/page.tsx`
- `/track-order` → `src/app/track-order/page.tsx`
- `/wishlist` → `src/app/wishlist/page.tsx`

### Not locked
- `src/lib/site-config.ts` (shared facts: phone, emails, hours, holidays, shipping, returns, mapsUrl)
- `src/app/v2/**`, `src/app/trial/**`, `src/app/styleguide/**`, `src/app/products-v2/**` (test/trial pages, to delete before launch)
- `src/components/trial/**`, `src/components/product-v2/**`, `src/lib/catalog/image-crop-v2.ts` (note: `src/lib/trial-departments-config.ts` IS locked because `src/lib/customizer/registry.ts` imports it)
- `supabase/**`, `scripts/**`, `package.json`, `package-lock.json`, `next.config.*`, `.env*`, root config files

### Pages still using placeholders / "Coming soon" (need design work later)
- `/collections/[slug]` (`src/app/collections/[slug]/page.tsx`)
- `/fabric-care` (`src/app/fabric-care/page.tsx`)
- `/faq` (`src/app/faq/page.tsx`)
- `/gifting` (`src/app/gifting/page.tsx`)
- `/privacy` (`src/app/privacy/page.tsx`)
- `/returns` (`src/app/returns/page.tsx`)
- `/returns/start` (`src/app/returns/start/page.tsx`)
- `/shipping` (`src/app/shipping/page.tsx`)
- `/shop` (`src/app/shop/page.tsx`)
- `/terms` (`src/app/terms/page.tsx`)
- `/track-order` (`src/app/track-order/page.tsx`)

---

# Locked Home-Page Sections (2026-12-02)

The entire home page (header through footer), including home-page photos, pre-footer, footer, and the floating WhatsApp button, is LOCKED by the owner (2026-12-02). Do not edit the files listed in `locked-files.json`, reorder sections in `src/app/page.tsx`, or remove/reorder `<PreFooter`, `<FooterV2`, or `<WhatsAppFloat` in `src/components/layout/SiteChrome.tsx` unless the owner explicitly approves.
To approve a change: `npm run lock:approve`.

## Locked Sections (top to bottom)
1. **Header** — `src/lib/header-config.ts`, `src/components/header/SiteHeader.tsx`, `src/components/header/TopBar.tsx`, `src/components/header/MenuDrawer.tsx`, `src/lib/drawer-config.ts`, `src/lib/drawer-images.ts`, `src/components/header/CountrySelector.tsx`, `src/components/brand/BrandLogo.tsx` (Side menu Option A — photo tiles locked 2026-12-03.)
2. **Hero** — `src/lib/hero-v2-config.ts`, `src/components/v2/HeroSliderV2.tsx`, `public/images/home/hero/hero-sweet.webp`, `public/images/home/hero/hero-moments.webp`, `public/images/home/hero/hero-dreams.webp`, `public/images/home/hero/hero-thread.webp`
3. **The World of Cocomishri** — `src/lib/world-config.ts`, `src/components/home/WorldOfCocomishri.tsx`, `public/brand/wordmark.svg`, `public/brand/mascot.svg`
4. **Baby + Toddler** — `src/lib/baby-toddler-config.ts`, `src/components/home/DepartmentSection.tsx`
5. **Girls + Boys** — `src/lib/girls-boys-config.ts`, `src/components/home/PhotoPair.tsx`
6. **Our story video** — `src/lib/story-video-config.ts`, `src/components/home/StoryVideo.tsx`, `public/videos/story.mp4`, `public/images/home/story-poster.jpg`
7. **Clothesline** — `src/lib/clothesline-config.ts`, `src/components/home/Clothesline.tsx`
8. **What's the little occasion?** — `src/lib/occasions-config.ts`, `src/components/home/Occasions.tsx`
9. **Good news (mishri strip)** — `src/lib/good-news-config.ts`, `src/components/home/GoodNews.tsx`, `public/images/home/good-news.webp`
10. **Gift Shop** — `src/lib/gifting-config.ts`, `src/components/home/GiftUnwrap.tsx`
11. **Community ("Little ones, big family")** — `src/lib/community-config.ts`, `src/components/home/Community.tsx`
12. **Pre-footer** — `src/lib/pre-footer-config.ts`, `src/components/layout/PreFooter.tsx`
13. **Footer** — `src/components/v2/FooterV2.tsx`
14. **Floating WhatsApp button** — `src/components/layout/WhatsAppFloat.tsx`
15. **Home image slots** — `src/lib/home-images.ts`

Photo swaps (sample → real shoot photos) are still allowed when the owner asks, followed by `npm run lock:approve`.

## Our story page — LOCKED by the owner (2026-12-16)
- `src/app/our-story/page.tsx`
- `src/components/story/DashedEmblem.tsx`
- `src/components/story/DoubleCrystalFrame.tsx`
- `src/components/story/MomentsTicker.tsx`
- `src/components/story/PhilosophyGrid.tsx`
- `src/components/story/StoryMosaic.tsx`
- `src/components/story/StoryPicture.tsx`
- `src/lib/story/story-images.ts`
- `src/lib/story/story-nav.ts`
- `public/images/story/founders-family.webp`

Photo swaps (samples → owner's real photos: hero, workshop, founders) and real data for collaborations/careers are allowed when the owner asks, followed by `npm run lock:approve`. Note: content lives in `src/content` (unlocked, CMS-ready).

## Product page — locked 2026-12-16
- `src/app/products/[slug]/page.tsx`
- `src/components/product/ProductIntro.tsx`
- `src/components/product/CollectionBand.tsx`
- `src/components/product/WearItFor.tsx`
- `src/components/product/ProductDetails.tsx`
- `src/components/product/BuySection.tsx`
- `src/components/product/LookDialog.tsx`
- `src/components/product/GalleryViewer.tsx`
- `src/components/product/MoreToLove.tsx`
- `src/components/product/ProductCard.tsx`
- `src/components/product/CustomStory.tsx`
- `src/components/product/ShopByCategory.tsx`
- `src/components/bag/PinDeliveryCheck.tsx`
- `src/lib/catalog/image-crop.ts`

Section order in `src/app/products/[slug]/page.tsx`: `ProductIntro` → `CollectionBand` → `WearItFor` → `ProductDetails` → `BuySection` → `MoreToLove` → `CustomStory` → `ShopByCategory`.

Unlocked data/content files (still editable): `src/lib/catalog/product-detail.ts`, `src/lib/catalog/collection-bands.ts`, `src/lib/catalog/pdp-extras.ts`, `src/lib/mock/*`.

## Trials (not locked)
- `/products-v2/[slug]` (`src/app/products-v2/[slug]/page.tsx`, `src/components/product-v2/BuySectionV2.tsx`, `src/components/product-v2/MoreToLoveV2.tsx`, `src/lib/catalog/image-crop-v2.ts`) — buy-first trial product page (`noindex`, not linked from menus; `WearItForV2.tsx`, `ProductDetailsV2.tsx`, and `CollectionBandV2.tsx` are currently unused):
  - `/products-v2/sample-product-1`
  - `/products-v2/sample-product-2`
  - `/products-v2/sample-product-3`
  - `/products-v2/sample-product-4`
  - `/products-v2/sample-product-5`
  - `/products-v2/sample-product-6`
  - `/products-v2/sample-product-7`
  - `/products-v2/sample-product-8`
  - `/products-v2/sample-product-9`
  - `/products-v2/sample-product-10`

## Contact page — LOCKED by the owner (2026-12-22)

4 sections: live hours hero with day-cycle sky, weather and 24-hour dial · How can we help? bento · Send us a message form · Find us map.

Locked files:
- `src/app/contact/page.tsx`
- `src/components/contact/LiveHoursHero.tsx`
- `src/components/contact/HoursDial.tsx`
- `src/components/contact/DaySky.tsx`
- `src/components/contact/WeatherLayer.tsx`
- `src/components/contact/Cloud.tsx`
- `src/components/contact/HelpBento.tsx`
- `src/components/contact/MessageSection.tsx`
- `src/components/contact/FindUs.tsx`
- `src/lib/hours.ts`
- `src/lib/weather.ts`
- `src/content/pages/contact.ts`
- `public/images/contact/old-phone.avif`
- `public/images/contact/message-bg.avif`
- `public/brand/maps/india-dots.svg`

Note: Hours, holidays, phone, emails and the Maps link are edited in `site-config.ts`, which is not locked. Live weather at launch only needs `NEXT_PUBLIC_WEATHER_URL` (no code change).
