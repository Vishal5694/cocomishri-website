## Approved and locked pages: Home, Our story, Meet the family, Contact (2026-12-24). All other pages are drafts and not locked yet.

Any change to a locked file needs Vishal's explicit approval in the prompt, then `npm run lock:approve`.
Do not edit files in `locked-files.json`, reorder sections in `src/app/page.tsx` or `src/app/our-story/page.tsx`, or remove/reorder `<PreFooter`, `<FooterV2`, or `<WhatsAppFloat` in `src/components/layout/SiteChrome.tsx` unless the owner explicitly approves.

### Locked pages (route → files)

#### 1. Home (`/`)
- `src/app/page.tsx`
- Components: `src/components/v2/HeroSliderV2.tsx`, `src/components/v2/CampaignTitle.tsx`, `src/components/v2/TextLink.tsx`, `src/components/home/WorldOfCocomishri.tsx`, `src/components/home/DepartmentSection.tsx`, `src/components/home/PhotoPair.tsx`, `src/components/home/StoryVideo.tsx`, `src/components/home/Clothesline.tsx`, `src/components/home/Occasions.tsx`, `src/components/home/GoodNews.tsx`, `src/components/home/GiftUnwrap.tsx`, `src/components/home/Community.tsx`
- Content & configs: `src/content/home.ts`, `src/lib/hero-v2-config.ts`, `src/lib/world-config.ts`, `src/lib/baby-toddler-config.ts`, `src/lib/girls-boys-config.ts`, `src/lib/story-video-config.ts`, `src/lib/clothesline-config.ts`, `src/lib/occasions-config.ts`, `src/lib/good-news-config.ts`, `src/lib/gifting-config.ts`, `src/lib/community-config.ts`, `src/lib/department-sections-config.ts`, `src/lib/home-images.ts`
- Assets: `public/images/home/hero/hero-sweet.webp`, `public/images/home/hero/hero-moments.webp`, `public/images/home/hero/hero-dreams.webp`, `public/images/home/hero/hero-thread.webp`, `public/images/home/good-news.webp`, `public/images/home/story-poster.jpg`, `public/videos/story.mp4`

#### 2. Our story (`/our-story`)
- `src/app/our-story/page.tsx`
- Components: `src/components/story/DashedEmblem.tsx`, `src/components/story/DoubleCrystalFrame.tsx`, `src/components/story/MomentsTicker.tsx`, `src/components/story/PhilosophyGrid.tsx`, `src/components/story/StoryMosaic.tsx`, `src/components/story/StoryPicture.tsx`
- Content & data: `src/content/our-story.ts`, `src/lib/story/story-images.ts`, `src/lib/story/story-nav.ts`, `src/lib/story/careers.ts`, `src/lib/story/collaborations.ts`, `src/lib/story/samples.ts`
- Assets: `public/images/story/founders-family.webp`

#### 3. Meet the family (`/our-story/family`)
- `src/app/our-story/family/page.tsx`
- Components: `src/components/story/FounderStory.tsx`
- Data: `src/lib/story/family.ts`
- Assets: `public/images/family/vishal-dhiman.avif`, `public/images/family/abhishek-singh-rana.avif`, `public/images/family/anvi-singh-jadoun.avif`, `public/images/family/akriti-singh-rana.avif`

#### 4. Contact (`/contact`)
- `src/app/contact/page.tsx`
- Components: `src/components/contact/LiveHoursHero.tsx`, `src/components/contact/HoursDial.tsx`, `src/components/contact/DaySky.tsx`, `src/components/contact/WeatherLayer.tsx`, `src/components/contact/Cloud.tsx`, `src/components/contact/HelpBento.tsx`, `src/components/contact/MessageSection.tsx`, `src/components/contact/FindUs.tsx`
- Content & data: `src/content/pages/contact.ts`, `src/lib/hours.ts`, `src/lib/weather.ts`
- Assets: `public/images/contact/old-phone.avif`, `public/images/contact/message-bg.avif`, `public/brand/maps/india-dots.svg`

#### 5. Shared layout, header, footer & shared dependencies
- Root & styles: `src/app/layout.tsx`, `src/app/globals.css`, `src/content/index.ts`, `src/content/site-chrome.ts`
- Header, menu drawer, footer & chrome: `src/components/layout/SiteChrome.tsx`, `src/components/header/SiteHeader.tsx`, `src/components/header/TopBar.tsx`, `src/components/header/MenuDrawer.tsx`, `src/components/header/CountrySelector.tsx`, `src/components/header/AccountHoverCard.tsx`, `src/components/brand/BrandLogo.tsx`, `src/components/layout/PreFooter.tsx`, `src/components/v2/FooterV2.tsx`, `src/components/layout/WhatsAppFloat.tsx`, `src/components/layout/Container.tsx`, `src/components/layout/CurrentYear.tsx`, `src/components/layout/IntentPrefetch.tsx`, `src/components/layout/Panel.tsx`, `src/components/layout/RouteProgress.tsx`, `src/components/layout/ScrollToTop.tsx`, `src/components/layout/SearchPanel.tsx`
- Shared UI & auth/customizer overlays: `src/components/ui/BrandImage.tsx`, `src/components/ui/Toast.tsx`, `src/components/ui/sparkle.tsx`, `src/components/auth/OtpInput.tsx`, `src/components/auth/SignInModal.tsx`, `src/components/customizer/CustomizerPanel.tsx`, `src/components/customizer/PhonePreview.tsx`
- Shared configs, stores & utilities: `src/lib/header-config.ts`, `src/lib/drawer-config.ts`, `src/lib/drawer-images.ts`, `src/lib/pre-footer-config.ts`, `src/lib/navigation.ts`, `src/lib/asset.ts`, `src/lib/brand-colors.ts`, `src/lib/image-loader.ts`, `src/lib/images.ts`, `src/lib/utils.ts`, `src/lib/customisation-config.ts`, `src/lib/auth/auth-config.ts`, `src/lib/auth/auth-context.tsx`, `src/lib/auth/auth-service.ts`, `src/lib/cart/cart-config.ts`, `src/lib/cart/cart-store.ts`, `src/lib/cart/coupons.ts`, `src/lib/cart/totals.ts`, `src/lib/cart/useCartCount.ts`, `src/lib/customizer/CustomizerContext.tsx`, `src/lib/customizer/registry.ts`, `src/lib/customizer/types.ts`, `src/lib/department/DepartmentContext.tsx`, `src/lib/search/getSuggestions.ts`, `src/lib/search/recent.ts`, `src/lib/search/search-index.ts`, `src/lib/search/searchSite.ts`, `src/lib/search/synonyms.ts`, `src/lib/storage/useFavourites.ts`, `src/lib/storage/useRecentlyViewed.ts`, `src/lib/ui/PanelContext.tsx`, `src/lib/ui/toast-store.ts`, `src/lib/ui/useMediaQuery.ts`
- Brand assets: `public/brand/full-logo.svg`, `public/brand/mascot.svg`, `public/brand/wordmark.svg`, `public/brand/wordmark-cream.svg`

### Draft / Not locked
- `src/lib/site-config.ts` (shared facts: phone, emails, hours, holidays, shipping, returns, mapsUrl)
- Draft pages, their components, and their content/data:
  - `/shop`, `/collections/[slug]`, `/products/[slug]`, `/bag`, `/checkout`, `/wishlist`, `/search`
  - `/size-finder`, `/size-guide`, `/customisation`, `/gifting`, `/faq`, `/shipping`, `/returns`, `/returns/start`, `/fabric-care`, `/track-order`, `/privacy`, `/terms`, `/account`
  - `/journal`, `/our-story/lullabies`, `/our-story/press`, `/our-story/work-with-us`, `not-found`
- Trials: `src/app/v2/**`, `src/app/trial/**`, `src/app/styleguide/**`, `src/app/products-v2/**`, `src/components/trial/**`, `src/components/product-v2/**`, `src/lib/catalog/image-crop-v2.ts`, `src/lib/trial-departments-config.ts`
- `supabase/**`, `scripts/**`, `package.json`, `package-lock.json`, `next.config.*`, `.env*`, root config files
