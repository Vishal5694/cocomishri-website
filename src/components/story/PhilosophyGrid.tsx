import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";
import { getContent } from "@/content";
import {
  resolveStoryImage,
  type StoryImageKey,
} from "@/content/our-story";
import { cn } from "@/lib/utils";

function CollageTile({
  imageKey,
  ratio,
}: {
  imageKey: StoryImageKey;
  ratio: "tall" | "short";
}) {
  const { src, alt } = resolveStoryImage(imageKey);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-sand-100 aspect-square",
        ratio === "tall" ? "lg:aspect-[2/3]" : "lg:aspect-[324/365]"
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 320px, 50vw"
          loading="lazy"
          className="object-cover"
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full bg-sand-100">
          <Image
            src={asset("/brand/mascot.svg")}
            alt={alt}
            width={96}
            height={96}
            loading="lazy"
            className="w-20 h-20 object-contain opacity-80"
          />
        </div>
      )}
    </div>
  );
}

function CollageBlock({
  keys,
  className,
}: {
  keys: [StoryImageKey, StoryImageKey, StoryImageKey, StoryImageKey];
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-[8px]", className)}>
      <div className="flex flex-col gap-[8px]">
        <CollageTile imageKey={keys[0]} ratio="tall" />
        <CollageTile imageKey={keys[1]} ratio="short" />
      </div>
      <div className="flex flex-col gap-[8px]">
        <CollageTile imageKey={keys[2]} ratio="short" />
        <CollageTile imageKey={keys[3]} ratio="tall" />
      </div>
    </div>
  );
}

function TextPanel({
  heading,
  boldLine,
  paragraphs,
  linkText,
  linkHref,
  className,
}: {
  heading: React.ReactNode;
  boldLine?: string;
  paragraphs: string[];
  linkText: string;
  linkHref: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "py-[40px] px-[24px] lg:py-0 lg:px-[80px] flex flex-col justify-center",
        className
      )}
      style={{
        backgroundColor: "var(--color-sand-100)",
        backgroundImage:
          "radial-gradient(rgba(148,82,31,.09) 1px, transparent 1.2px)",
        backgroundSize: "6px 6px",
      }}
    >
      <div className="max-w-[470px]">
        <h2 className="font-body font-light uppercase text-[34px] leading-[1.1] text-cocoa-900 mb-[26px]">
          {heading}
        </h2>

        {boldLine ? (
          <p className="font-body font-semibold text-[14px] text-cocoa-900 mb-[14px]">
            {boldLine}
          </p>
        ) : null}

        <div className="space-y-[14px] font-body font-light text-[14px] leading-[1.65] text-cocoa-700">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <div className="mt-[14px]">
          <Link
            href={linkHref}
            className="min-h-[44px] inline-flex items-center font-body font-semibold text-[12px] uppercase tracking-[0.16em] text-cocoa-900 hover:text-blush-700 hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <span className="border-b border-cocoa-900 pb-[3px]">
              {linkText} &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PhilosophyGrid() {
  const { philosophy } = getContent("ourStory");
  const { design, mindfulness } = philosophy;

  return (
    <section
      id={philosophy.id}
      className="pt-0 pb-[56px] md:pb-[96px] scroll-mt-0"
    >
      <div className="max-w-[1000px] mx-auto px-6 text-center mb-[56px] md:mb-[96px]">
        <p className="font-body font-light uppercase text-[22px] lg:text-[30px] leading-[1.25] text-cocoa-900">
          {philosophy.statement}
        </p>
      </div>

      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-[8px]">
        {/* Row 1: Text Panel A + Collage A */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[8px]">
          <TextPanel
            heading={
              <>
                {design.headingLines[0]}
                <br className="hidden lg:block" /> {design.headingLines[1]}
              </>
            }
            paragraphs={design.paragraphs}
            linkText={design.linkText}
            linkHref={design.linkHref}
          />
          <CollageBlock keys={design.imageKeys} />
        </div>

        {/* Row 2: Collage B + Text Panel B (phone stacks panel first, then collage) */}
        <div
          id={mindfulness.id}
          className="grid grid-cols-1 lg:grid-cols-2 gap-[8px] scroll-mt-0"
        >
          <TextPanel
            className="order-1 lg:order-2"
            heading={
              <>
                {mindfulness.headingLines[0]}
                <br className="hidden lg:block" /> {mindfulness.headingLines[1]}
              </>
            }
            boldLine={mindfulness.boldLine}
            paragraphs={mindfulness.paragraphs}
            linkText={mindfulness.linkText}
            linkHref={mindfulness.linkHref}
          />
          <CollageBlock
            className="order-2 lg:order-1"
            keys={mindfulness.imageKeys}
          />
        </div>
      </div>
    </section>
  );
}
