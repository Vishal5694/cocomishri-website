import Image from "next/image";
import Link from "next/link";
import { MishriCrystalIcon } from "@/components/story/DashedEmblem";
import { asset } from "@/lib/asset";
import { customStory } from "@/lib/catalog/pdp-extras";

export function CustomStory() {
  return (
    <section
      aria-labelledby="pdp-custom-story-heading"
      className="relative w-full max-w-[1400px] mx-auto mt-[32px] lg:mt-[56px] px-[16px] py-[40px] lg:px-0 lg:py-[72px] overflow-hidden bg-sand-200"
    >
      {customStory.background.src ? (
        <Image
          src={customStory.background.src}
          alt={customStory.background.alt}
          fill
          sizes="(max-width: 1400px) 100vw, 1400px"
          loading="lazy"
          aria-hidden="true"
          className="object-cover grayscale"
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cocoa-900/10 pointer-events-none"
      />

      <div className="relative z-10 mx-auto max-w-[460px] lg:max-w-none grid grid-cols-1 lg:grid-cols-[400px_420px] justify-center gap-[12px] lg:gap-[16px]">
        {/* Photo card */}
        <div className="bg-cream-50 p-[16px]">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand-100">
            {customStory.photo.src ? (
              <Image
                src={customStory.photo.src}
                alt={customStory.photo.alt}
                fill
                sizes="(max-width: 1023px) 92vw, 368px"
                loading="lazy"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Image
                  src={asset("/brand/mascot.svg")}
                  alt={customStory.photo.alt}
                  width={96}
                  height={96}
                  className="w-20 h-20 object-contain opacity-80"
                />
              </div>
            )}
          </div>
        </div>

        {/* Text card */}
        <div className="bg-cream-50 px-[24px] py-[36px] lg:px-[40px] lg:py-[44px] flex flex-col items-center justify-center text-center">
          <h2
            id="pdp-custom-story-heading"
            className="whitespace-pre-line font-heading font-normal text-[30px] leading-[1.15] text-cocoa-900 mb-[14px]"
          >
            {customStory.title}
          </h2>

          <div className="mb-[16px]" aria-hidden="true">
            <MishriCrystalIcon size={26} className="text-blush-700" />
          </div>

          <div className="flex flex-col gap-[14px] font-body font-normal text-[14px] leading-[1.7] text-cocoa-700">
            {customStory.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {customStory.quote ? (
            <figure className="mt-[18px]">
              <blockquote className="font-heading italic text-[15px] leading-[1.5] text-blush-700">
                &ldquo;{customStory.quote.text}&rdquo;
              </blockquote>
              <figcaption className="mt-[4px] font-body text-[12.5px] text-cocoa-500">
                {customStory.quote.name}
                {customStory.quote.role ? `, ${customStory.quote.role}` : ""}
              </figcaption>
            </figure>
          ) : null}

          <Link
            href={customStory.link.href}
            className="mt-[22px] inline-flex items-center min-h-[44px] font-body font-semibold text-[11.5px] tracking-[0.14em] uppercase text-cocoa-900 underline underline-offset-4 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-4"
          >
            {customStory.link.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
