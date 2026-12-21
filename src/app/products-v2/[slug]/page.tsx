import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BuySectionV2 } from "@/components/product-v2/BuySectionV2";
import { MoreToLoveV2 } from "@/components/product-v2/MoreToLoveV2";
import { CustomStory } from "@/components/product/CustomStory";
import { ShopByCategory } from "@/components/product/ShopByCategory";
import { getContent } from "@/content";
import {
  cleanSampleNameV2,
  cleanSampleTextV2,
} from "@/lib/catalog/image-crop-v2";

const productsContent = getContent("products");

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

  return (
    <>
      <BuySectionV2 product={detail} />
      <MoreToLoveV2 product={detail} />
      <CustomStory />
      <ShopByCategory />
    </>
  );
}
