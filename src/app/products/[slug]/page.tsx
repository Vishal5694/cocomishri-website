import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { ProductIntro } from "@/components/product/ProductIntro";
import { mockProducts } from "@/lib/mock/products";
import {
  allProductDetailSlugs,
  getProductDetail,
} from "@/lib/catalog/product-detail";

export function generateStaticParams() {
  const slugs = new Set([
    ...mockProducts.map((p) => p.slug),
    ...allProductDetailSlugs(),
  ]);
  return Array.from(slugs).map((slug) => ({ slug }));
}

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = getProductDetail(slug);
  if (detail) {
    return {
      title: detail.name,
      description: detail.shortDescription,
    };
  }
  const product = mockProducts.find((p) => p.slug === slug);
  return {
    title: product ? product.name : "Product",
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const detail = getProductDetail(slug);
  if (detail) {
    return <ProductIntro product={detail} />;
  }

  const product = mockProducts.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  return <ComingSoon title={product.name} eyebrow="Shop" />;
}
