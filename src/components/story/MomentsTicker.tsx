import { MishriCrystalIcon } from "./DashedEmblem";

const MOMENTS = [
  "Naming ceremony",
  "First birthday",
  "Festive days",
  "Everyday play",
  "Nap time",
  "Family weddings",
];

function MomentsList({ isDuplicate = false }: { isDuplicate?: boolean }) {
  return (
    <ul
      aria-label={isDuplicate ? undefined : "Moments we dress for"}
      aria-hidden={isDuplicate ? true : undefined}
      className={
        isDuplicate
          ? "flex items-center shrink-0 gap-[44px] pr-[44px] motion-reduce:hidden"
          : "flex items-center shrink-0 gap-[44px] pr-[44px] motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:w-full motion-reduce:pr-0 motion-reduce:gap-y-4 motion-reduce:px-4"
      }
    >
      {MOMENTS.map((moment, idx) => (
        <li
          key={moment}
          className="flex items-center gap-[44px] shrink-0 whitespace-nowrap font-body font-normal text-[13px] md:text-[15px] uppercase tracking-[0.2em] text-cocoa-900"
        >
          <span>{moment}</span>
          <MishriCrystalIcon
            size={20}
            className={
              !isDuplicate && idx === MOMENTS.length - 1
                ? "motion-reduce:hidden"
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}

export function MomentsTicker() {
  return (
    <div className="group w-full border-y border-sand-300 py-[22px] mt-[40px] md:mt-[64px] overflow-hidden">
      <div className="flex w-max animate-moments-marquee motion-reduce:animate-none motion-reduce:w-full">
        <MomentsList />
        <MomentsList isDuplicate />
      </div>
    </div>
  );
}
