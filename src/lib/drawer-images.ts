export interface DrawerImageEntry {
  src: string;
  sampleSrc: string;
  alt: string;
  ratio: "1/1";
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const drawerImages = {
  "drawer-baby-girls": {
    src: "",
    sampleSrc: u("1578178107900-e8ef3855b9cf"),
    alt: "Baby girl in a soft pastel cotton outfit",
    ratio: "1/1",
  },
  "drawer-baby-boys": {
    src: "",
    sampleSrc: u("1662916269397-3c1a71515735"),
    alt: "Baby boy in a comfortable cotton romper",
    ratio: "1/1",
  },
  "drawer-baby-new": {
    src: "",
    sampleSrc: u("1661600500531-aa1e8bd7cc11"),
    alt: "Toddler resting cosily under a soft blanket",
    ratio: "1/1",
  },
  "drawer-baby-best": {
    src: "",
    sampleSrc: u("1641867943064-51eb03c560b8"),
    alt: "Mother smiling with her baby in soft everyday wear",
    ratio: "1/1",
  },
  "drawer-girls-all": {
    src: "",
    sampleSrc: u("1663050006423-4cb1dc19ff7f"),
    alt: "Toddler girl in a pink tulle dress outdoors",
    ratio: "1/1",
  },
  "drawer-girls-dresses": {
    src: "",
    sampleSrc: u("1757693075207-32944391b4de"),
    alt: "Little girl in a celebration dress",
    ratio: "1/1",
  },
  "drawer-girls-ethnic": {
    src: "",
    sampleSrc: u("1597294150753-b6e790b68d1c"),
    alt: "Child in festive ethnic wear in warm light",
    ratio: "1/1",
  },
  "drawer-girls-sets": {
    src: "",
    sampleSrc: u("1610674632272-2d3e9a345453"),
    alt: "Child playing at home in a soft co-ord set",
    ratio: "1/1",
  },
  "drawer-boys-all": {
    src: "",
    sampleSrc: u("1515215676803-119c88d493cf"),
    alt: "Toddler boy running through tall golden grass",
    ratio: "1/1",
  },
  "drawer-boys-ethnic": {
    src: "",
    sampleSrc: u("1627297713549-4a630282c760"),
    alt: "Boy in festive Indian ethnic wear",
    ratio: "1/1",
  },
  "drawer-boys-sets": {
    src: "",
    sampleSrc: u("1610674632272-2d3e9a345453"),
    alt: "Boy in a comfortable everyday co-ord set",
    ratio: "1/1",
  },
  "drawer-boys-tops": {
    src: "",
    sampleSrc: u("1662916269397-3c1a71515735"),
    alt: "Boy in a soft breathable cotton top",
    ratio: "1/1",
  },
  "drawer-gift-naming": {
    src: "",
    sampleSrc: u("1604917621956-10dfa7cce2e7"),
    alt: "Baby in a naming ceremony outfit held by a parent",
    ratio: "1/1",
  },
  "drawer-gift-shower": {
    src: "",
    sampleSrc: u("1751450236048-aa1981f7bc2d"),
    alt: "Wrapped gift box tied with a soft ribbon",
    ratio: "1/1",
  },
  "drawer-gift-girls": {
    src: "",
    sampleSrc: u("1663050006423-4cb1dc19ff7f"),
    alt: "Gift-ready dress for girls",
    ratio: "1/1",
  },
  "drawer-gift-boys": {
    src: "",
    sampleSrc: u("1515215676803-119c88d493cf"),
    alt: "Gift-ready outfit for boys",
    ratio: "1/1",
  },
} as const satisfies Record<string, DrawerImageEntry>;

export type DrawerImageKey = keyof typeof drawerImages;
