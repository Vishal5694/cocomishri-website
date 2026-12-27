import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionClient } from "@/components/collections/CollectionClient";
import { Container } from "@/components/layout/Container";
import { collectionsPageContent } from "@/content/pages/collections";
import {
  GIFT_GUIDES,
  OCCASIONS,
  getAllTaxonomySlugs,
  resolveCollectionSlug,
} from "@/lib/catalog/taxonomy";
import { SAMPLE_PRODUCTS } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

const OCCASION_TILE_CLASSES = [
  "bg-blush-100",
  "bg-sand-100",
  "bg-sage-100",
] as const;

const GUIDE_TILE_CLASSES = [
  "bg-sand-100",
  "bg-blush-100",
  "bg-sage-100",
  "bg-cream-50 border border-sand-300",
  "bg-sand-100",
] as const;

export function generateStaticParams() {
  return getAllTaxonomySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolved = resolveCollectionSlug(slug);
  if (!resolved) {
    return { title: collectionsPageContent.breadcrumbShop };
  }
  return {
    title: resolved.title,
    description: resolved.subtitle ?? collectionsPageContent.occasionsIndex.intro,
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const resolved = resolveCollectionSlug(slug);
  if (!resolved) notFound();

  if (resolved.kind === "occasions-index") {
    return (
      <div className="bg-cream-50 pb-16 lg:pb-24">
        <section className="pt-8 pb-8 lg:pt-12 lg:pb-12">
          <Container>
            <nav
              aria-label="Breadcrumb"
              className="font-body text-[12px] text-cocoa-500 flex items-center gap-1.5"
            >
              <Link href="/" className="hover:text-cocoa-900">
                {collectionsPageContent.breadcrumbHome}
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/shop" className="hover:text-cocoa-900">
                {collectionsPageContent.breadcrumbShop}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-cocoa-900">
                {collectionsPageContent.occasionsIndex.title}
              </span>
            </nav>

            <h1 className="mt-2 font-heading font-normal text-[36px] lg:text-[54px] leading-[1.08] tracking-[-0.015em] text-cocoa-900">
              {collectionsPageContent.occasionsIndex.title}
            </h1>
            <p className="mt-2.5 font-body text-[16px] lg:text-[18px] text-cocoa-700">
              {collectionsPageContent.occasionsIndex.intro}
            </p>
          </Container>
        </section>

        <section className="pb-12 lg:pb-16">
          <Container>
            <h2 className="font-heading font-normal text-[26px] lg:text-[32px] text-cocoa-900">
              {collectionsPageContent.occasionsIndex.occasionsHeading}
            </h2>
            <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              {OCCASIONS.map((occ, idx) => (
                <Link
                  key={occ.slug}
                  href={`/collections/${occ.slug}`}
                  className={cn(
                    "rounded-[18px] p-4 lg:p-5 min-h-[96px] flex flex-col justify-between hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    OCCASION_TILE_CLASSES[idx % OCCASION_TILE_CLASSES.length],
                  )}
                >
                  <h3 className="font-heading font-normal text-[17px] leading-snug text-cocoa-900">
                    {occ.title}
                  </h3>
                  <p className="mt-2 font-body text-[12.5px] text-cocoa-700">
                    {occ.line}
                  </p>
                </Link>
              ))}
            </div>
          </Container>
        </section>

        <section>
          <Container>
            <h2 className="font-heading font-normal text-[26px] lg:text-[32px] text-cocoa-900">
              {collectionsPageContent.occasionsIndex.guidesHeading}
            </h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
              {GIFT_GUIDES.map((guide, idx) => (
                <Link
                  key={guide.slug}
                  href={`/collections/${guide.slug}`}
                  className={cn(
                    "rounded-[18px] p-4 lg:p-5 min-h-[104px] flex flex-col justify-between hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    GUIDE_TILE_CLASSES[idx % GUIDE_TILE_CLASSES.length],
                  )}
                >
                  <h3 className="font-heading font-normal text-[18px] leading-snug text-cocoa-900">
                    {guide.title}
                  </h3>
                  <p className="mt-2 font-body text-[13px] text-cocoa-700">
                    {guide.line}
                  </p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      </div>
    );
  }

  const intro =
    resolved.kind === "category" && resolved.category
      ? collectionsPageContent.categoryIntros[resolved.category.slug]
      : (resolved.subtitle ?? "");

  return (
    <Suspense
      fallback={
        <div className="bg-cream-50 min-h-[60vh] py-12">
          <Container>
            <h1 className="font-heading font-normal text-[36px] lg:text-[54px] text-cocoa-900">
              {resolved.title}
            </h1>
          </Container>
        </div>
      }
    >
      <CollectionClient
        mode="collection"
        collection={resolved}
        intro={intro}
        allProducts={SAMPLE_PRODUCTS}
      />
    </Suspense>
  );
}
