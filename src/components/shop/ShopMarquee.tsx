import { shopPageContent } from "@/content/pages/shop";

export function ShopMarquee() {
  const phrase = `${shopPageContent.marqueeItems.join(" ✦ ")} ✦ `;

  return (
    <div
      className="w-full overflow-hidden bg-blush-500 text-[#2E1603] py-[10px] select-none"
      aria-label={shopPageContent.marqueeItems.join(", ")}
    >
      <style>{`
        @keyframes cm-shop-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .cm-shop-marquee-track {
          display: flex;
          width: max-content;
          animation: cm-shop-marquee 40s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-shop-marquee-track {
            animation: none;
          }
        }
      `}</style>
      <div className="cm-shop-marquee-track font-body font-bold text-[11px] tracking-[0.14em] uppercase whitespace-nowrap">
        <span className="pr-4">{phrase.repeat(3)}</span>
        <span aria-hidden="true" className="pr-4">
          {phrase.repeat(3)}
        </span>
      </div>
    </div>
  );
}
