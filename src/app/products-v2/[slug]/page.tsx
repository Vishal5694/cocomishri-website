import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuySectionV2 } from "@/components/product-v2/BuySectionV2";
import { CollectionBandV2 } from "@/components/product-v2/CollectionBandV2";
import { ProductDetailsV2 } from "@/components/product-v2/ProductDetailsV2";
import { WearItForV2 } from "@/components/product-v2/WearItForV2";
import { CustomStory } from "@/components/product/CustomStory";
import { MoreToLove } from "@/components/product/MoreToLove";
import { ShopByCategory } from "@/components/product/ShopByCategory";
import { getContent } from "@/content";
import {
  cleanSampleNameV2,
  cleanSampleTextV2,
} from "@/lib/catalog/image-crop-v2";

const productsContent = getContent("products");
const productPageContent = getContent("productPage");

export function generateStaticParams() {
  return productsContent.allProductDetailSlugs().map((slug) => ({ slug }));
}

interface ProductV2PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductV2PageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = productsContent.getProductDetail(slug);
  if (!detail) {
    return {
      title: "Product",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: cleanSampleNameV2(detail.name),
    description: cleanSampleTextV2(detail.shortDescription),
    robots: { index: false, follow: false },
  };
}

export default async function ProductV2Page({ params }: ProductV2PageProps) {
  const { slug } = await params;
  const detail = productsContent.getProductDetail(slug);
  if (!detail) {
    notFound();
  }

  const band = detail.collectionSlug
    ? productPageContent.collectionBands.find(
        (b) => b.slug === detail.collectionSlug
      ) ?? null
    : null;

  return (
    <>
      <BuySectionV2 product={detail} />
      <WearItForV2 items={detail.wearItFor} />
      <ProductDetailsV2 items={detail.details} />
      {band ? <CollectionBandV2 band={band} /> : null}
      <MoreToLove product={detail} band={band} />
      <CustomStory />
      <ShopByCategory />
    </>
  );
}
