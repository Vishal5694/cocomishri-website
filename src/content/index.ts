// Content files hold only words, photos ({ src, alt, focus?, zoom? }), links and lists.
// Sizes, colours, layout, animation stay in components/config. Sample items stay marked SAMPLE.
//
// Registered keys:
// - Core / shared: "ourStory", "home", "siteChrome", "navigation", "productPage", "products", "bag"
// - Story sub-pages: "storyFamily", "storyPress", "storyCareers", "storyLullabies", "storyJournal", "storyCollaborations", "storyNav"
// - Pages: "page.shipping", "page.returns", "page.returnsStart", "page.privacy", "page.terms", "page.faq",
//   "page.sizeGuide", "page.sizeFinder", "page.fabricCare", "page.contact", "page.gifting", "page.customisation",
//   "page.trackOrder", "page.account", "page.wishlist", "page.search", "page.shop", "page.collections",
//   "page.checkout", "page.notFound"

import { bagContent } from "@/content/bag";
import { homeContent } from "@/content/home";
import { ourStoryContent } from "@/content/our-story";
import { productPageContent } from "@/content/product-page";
import { siteChromeContent } from "@/content/site-chrome";
import { accountPageContent } from "@/content/pages/account";
import { checkoutPageContent } from "@/content/pages/checkout";
import { collectionsPageContent } from "@/content/pages/collections";
import { contactPageContent } from "@/content/pages/contact";
import { customisationPageContent } from "@/content/pages/customisation";
import { fabricCarePageContent } from "@/content/pages/fabric-care";
import { faqPageContent } from "@/content/pages/faq";
import { giftingPageContent } from "@/content/pages/gifting";
import { notFoundPageContent } from "@/content/pages/not-found";
import { privacyPageContent } from "@/content/pages/privacy";
import { returnsPageContent } from "@/content/pages/returns";
import { returnsStartPageContent } from "@/content/pages/returns-start";
import { searchPageContent } from "@/content/pages/search";
import { shippingPageContent } from "@/content/pages/shipping";
import { shopPageContent } from "@/content/pages/shop";
import { sizeFinderPageContent } from "@/content/pages/size-finder";
import { sizeGuidePageContent } from "@/content/pages/size-guide";
import { termsPageContent } from "@/content/pages/terms";
import { trackOrderPageContent } from "@/content/pages/track-order";
import { wishlistPageContent } from "@/content/pages/wishlist";
import * as productDetailContent from "@/lib/catalog/product-detail";
import * as navigationContent from "@/lib/navigation";
import * as storyCareersContent from "@/lib/story/careers";
import * as storyCollaborationsContent from "@/lib/story/collaborations";
import * as storyFamilyContent from "@/lib/story/family";
import * as storyJournalContent from "@/lib/story/journal";
import * as storyLullabiesContent from "@/lib/story/lullabies";
import * as storyPressContent from "@/lib/story/press";
import * as storyNavContent from "@/lib/story/story-nav";

const CONTENT_REGISTRY = {
  ourStory: ourStoryContent,
  home: homeContent,
  siteChrome: siteChromeContent,
  navigation: navigationContent,
  productPage: productPageContent,
  products: productDetailContent,
  bag: bagContent,
  storyFamily: storyFamilyContent,
  storyPress: storyPressContent,
  storyCareers: storyCareersContent,
  storyLullabies: storyLullabiesContent,
  storyJournal: storyJournalContent,
  storyCollaborations: storyCollaborationsContent,
  storyNav: storyNavContent,
  "page.shipping": shippingPageContent,
  "page.returns": returnsPageContent,
  "page.returnsStart": returnsStartPageContent,
  "page.privacy": privacyPageContent,
  "page.terms": termsPageContent,
  "page.faq": faqPageContent,
  "page.sizeGuide": sizeGuidePageContent,
  "page.sizeFinder": sizeFinderPageContent,
  "page.fabricCare": fabricCarePageContent,
  "page.contact": contactPageContent,
  "page.gifting": giftingPageContent,
  "page.customisation": customisationPageContent,
  "page.trackOrder": trackOrderPageContent,
  "page.account": accountPageContent,
  "page.wishlist": wishlistPageContent,
  "page.search": searchPageContent,
  "page.shop": shopPageContent,
  "page.collections": collectionsPageContent,
  "page.checkout": checkoutPageContent,
  "page.notFound": notFoundPageContent,
} as const;

export type ContentKey = keyof typeof CONTENT_REGISTRY;

export function getContent<K extends ContentKey>(
  key: K
): (typeof CONTENT_REGISTRY)[K] {
  return CONTENT_REGISTRY[key];
}
