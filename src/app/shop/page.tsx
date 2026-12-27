import { Suspense } from "react";
import type { Metadata } from "next";
import { CollectionClient } from "@/components/collections/CollectionClient";
import { Container } from "@/components/layout/Container";
import { shopPageContent } from "@/content/pages/shop";
import { SAMPLE_PRODUCTS } from "@/lib/mock/sample-products";

export const metadata: Metadata = {
  title: shopPageContent.metaTitle,
  description: shopPageContent.metaDescription,
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-cream-50 min-h-[60vh] py-12">
          <Container>
            <h1 className="font-heading font-medium text-[46px] lg:text-[96px] text-cocoa-900">
              {shopPageContent.titlePrefix}
              <em className="italic text-blush-700">
                {shopPageContent.titleItalic}
              </em>
            </h1>
          </Container>
        </div>
      }
    >
      <CollectionClient
        mode="shop"
        intro={shopPageContent.lead}
        allProducts={SAMPLE_PRODUCTS}
      />
    </Suspense>
  );
}
