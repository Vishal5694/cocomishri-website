import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";
import {
  resolveStoryImage,
  type StoryImageKey,
} from "@/lib/story/story-images";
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
  return (
    <section
      id="made-under-our-watch"
      className="pt-0 pb-[56px] md:pb-[96px] scroll-mt-0"
    >
      <div className="max-w-[1000px] mx-auto px-6 text-center mb-[56px] md:mb-[96px]">
        <p className="font-body font-light uppercase text-[22px] lg:text-[30px] leading-[1.25] text-cocoa-900">
          No glitter, no fuss. Just softness, and it&apos;ll always be that way.
        </p>
      </div>

      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-[8px]">
        {/* Row 1: Text Panel A + Collage A */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[8px]">
          <TextPanel
            heading={
              <>
                Our design
                <br className="hidden lg:block" /> philosophy
              </>
            }
            paragraphs={[
              "Our aim has always been simple: clothes that feel as good as they look, for little ones who never sit still.",
              "We believe in soft fabrics, easy shapes and gentle colours. Every piece is designed for how children really move: crawling, napping, wriggling and exploring.",
              "We love the small details too, a neat seam, a soft finish, a little Indian touch, because the little things are what children and parents remember.",
              "And every piece is made under our own watch. Before anything reaches you, we ask one question: would we put this on our Mishri?",
            ]}
            linkText="Meet the family"
            linkHref="/our-story/family"
          />
          <CollageBlock keys={["watch-1", "watch-2", "watch-3", "watch-4"]} />
        </div>

        {/* Row 2: Collage B + Text Panel B (phone stacks panel first, then collage) */}
        <div
          id="softness-you-can-feel"
          className="grid grid-cols-1 lg:grid-cols-2 gap-[8px] scroll-mt-0"
        >
          <TextPanel
            className="order-1 lg:order-2"
            heading={
              <>
                Mindfulness
                <br className="hidden lg:block" /> at Cocomishri
              </>
            }
            boldLine="What does it mean to dress little ones mindfully?"
            paragraphs={[
              "A baby can't tell you when something itches. So we always start with the fabric: smooth, breathable and gentle on delicate skin.",
              "We make every piece under our own watch, so the quality stays the same, piece after piece.",
              "We keep our prices honest and fair for families, because good clothes for children shouldn't be a luxury.",
              "Small steps, but they matter to us. For tips on caring for every piece,",
            ]}
            linkText="Fabric & care"
            linkHref="/fabric-care"
          />
          <CollageBlock
            className="order-2 lg:order-1"
            keys={["soft-1", "soft-2", "soft-3", "soft-4"]}
          />
        </div>
      </div>
    </section>
  );
}
