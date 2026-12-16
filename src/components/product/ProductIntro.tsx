import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MishriCrystalIcon } from "@/components/story/DashedEmblem";
import { asset } from "@/lib/asset";
import { formatINR } from "@/lib/site-config";
import {
  AGE_GROUP_LABELS,
  GENDER_LABELS,
  type ProductDetail,
} from "@/lib/catalog/product-detail";

export function ProductIntro({ product }: { product: ProductDetail }) {
  const skipGender =
    product.gender === "unisex" &&
    (product.ageGroup === "newborn" || product.ageGroup === "infant");
  const categorySlug = product.category.toLowerCase().replace(/\s+/g, "-");

  const crumbs = [
    {
      label: AGE_GROUP_LABELS[product.ageGroup],
      href: `/shop?age=${product.ageGroup}`,
    },
    ...(skipGender
      ? []
      : [
          {
            label: GENDER_LABELS[product.gender],
            href: `/shop?age=${product.ageGroup}&gender=${product.gender}`,
          },
        ]),
    {
      label: product.category,
      href: skipGender
        ? `/shop?age=${product.ageGroup}&category=${categorySlug}`
        : `/shop?age=${product.ageGroup}&gender=${product.gender}&category=${categorySlug}`,
    },
  ];

  const heroImage = product.images[0];
  const focusX = heroImage?.focus?.x ?? 50;
  const focusY = heroImage?.focus?.y ?? 40;
  const zoom = heroImage?.zoom ?? 1;

  return (
    <section className="w-full bg-cream-50 pt-[28px] pb-[56px] lg:pb-[96px]">
      <div className="max-w-[1110px] mx-auto px-6">
        <nav aria-label="Breadcrumb" className="mb-[18px]">
          <ol className="flex flex-wrap items-center gap-1.5 font-body font-semibold text-[11px] tracking-[0.16em] uppercase text-cocoa-700">
            {crumbs.map((crumb, index) => (
              <React.Fragment key={crumb.href}>
                {index > 0 ? (
                  <li aria-hidden="true" className="select-none">
                    &middot;
                  </li>
                ) : null}
                <li>
                  <Link
                    href={crumb.href}
                    className="text-cocoa-700 hover:text-cocoa-900 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {crumb.label}
                  </Link>
                </li>
              </React.Fragment>
            ))}
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[560px_1fr] gap-[32px] lg:gap-[64px] items-center">
          {/* Left: arch photo tile */}
          <div className="bg-blush-100 pt-[24px] px-[28px] lg:pt-[40px] lg:px-[44px] pb-0 rounded-[4px]">
            <div
              className="relative w-full aspect-[4/5] overflow-hidden bg-sand-100"
              style={{ borderRadius: "50% 50% 0 0 / 38% 38% 0 0" }}
            >
              {heroImage?.src ? (
                <Image
                  src={heroImage.src}
                  alt={heroImage.alt}
                  fill
                  priority
                  sizes="(min-width:1024px) 472px, 90vw"
                  className="object-cover"
                  style={{
                    objectPosition: `${focusX}% ${focusY}%`,
                    transform: `scale(${zoom})`,
                    transformOrigin: `${focusX}% ${focusY}%`,
                  }}
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full">
                  <Image
                    src={asset("/brand/mascot.svg")}
                    alt={product.name}
                    width={96}
                    height={96}
                    priority
                    className="w-20 h-20 object-contain opacity-80"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: text column */}
          <div className="max-w-[430px]">
            <div
              aria-hidden="true"
              className="w-[48px] h-[48px] rounded-full border border-dashed border-blush-500 flex items-center justify-center mb-[22px]"
            >
              <MishriCrystalIcon size={20} className="text-blush-700" />
            </div>

            <p className="font-body font-semibold text-[11px] tracking-[0.18em] uppercase text-cocoa-700 mb-[14px]">
              {product.fabricLine} &middot; {product.category}
            </p>

            <h1 className="font-heading font-normal text-[30px] lg:text-[40px] leading-[1.1] text-cocoa-900 mb-[16px]">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-2 mb-[18px]">
              <span className="font-body font-semibold text-[10px] tracking-[0.14em] uppercase text-cocoa-700">
                MRP
              </span>
              <span className="font-body font-semibold text-[20px] leading-none text-cocoa-900 tabular-nums">
                {formatINR(product.price)}
              </span>
              <span className="font-body font-semibold text-[10px] tracking-[0.14em] uppercase text-cocoa-700">
                INCL. OF ALL TAXES
              </span>
            </div>

            <p className="font-body font-normal text-[16px] leading-[1.6] text-cocoa-700 mb-[24px]">
              {product.shortDescription}
            </p>

            <dl className="border-t border-sand-300">
              <div className="grid grid-cols-[110px_1fr] items-center py-[13px] border-b border-sand-300">
                <dt className="font-body font-semibold text-[10.5px] tracking-[0.16em] uppercase text-cocoa-700">
                  COLOUR
                </dt>
                <dd className="font-body font-normal text-[14.5px] text-cocoa-900 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="w-[12px] h-[12px] rounded-[2px] border border-cocoa-900/25 shrink-0"
                    style={{ backgroundColor: product.colour.hex }}
                  />
                  <span>{product.colour.name}</span>
                </dd>
              </div>

              <div className="grid grid-cols-[110px_1fr] items-center py-[13px] border-b border-sand-300">
                <dt className="font-body font-semibold text-[10.5px] tracking-[0.16em] uppercase text-cocoa-700">
                  FABRIC
                </dt>
                <dd className="font-body font-normal text-[14.5px] text-cocoa-900">
                  {product.fabric}
                </dd>
              </div>

              <div className="grid grid-cols-[110px_1fr] items-center py-[13px] border-b border-sand-300">
                <dt className="font-body font-semibold text-[10.5px] tracking-[0.16em] uppercase text-cocoa-700">
                  AGE
                </dt>
                <dd className="font-body font-normal text-[14.5px] text-cocoa-900">
                  {product.ageLabel} &middot; {AGE_GROUP_LABELS[product.ageGroup]}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
