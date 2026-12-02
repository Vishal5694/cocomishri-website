export interface SynonymRule {
  triggers: readonly string[];
  targets: readonly string[];
  displayHint?: string;
  departmentHint?: "girls" | "boys" | "baby-toddler";
}

export const SYNONYM_RULES: readonly SynonymRule[] = [
  {
    triggers: ["romper", "onesie", "jumpsuit", "bodysuit", "sleepsuit"],
    targets: ["one-pieces", "one pieces", "rompers"],
    displayHint: "One-pieces",
  },
  {
    triggers: ["frock", "gown"],
    targets: ["dresses", "dress"],
    displayHint: "Dresses",
  },
  {
    triggers: ["t-shirt", "tshirt", "tee", "tees", "top"],
    targets: ["tops"],
    displayHint: "Tops",
  },
  {
    triggers: [
      "shorts",
      "pants",
      "trousers",
      "leggings",
      "joggers",
      "track pants",
      "jeans",
    ],
    targets: ["bottoms"],
    displayHint: "Bottoms",
  },
  {
    triggers: ["kurta", "kurti", "ethnic", "traditional", "angrakha"],
    targets: ["ethnic wear"],
    displayHint: "Ethnic wear",
  },
  {
    triggers: ["lehenga", "lehnga", "ghagra", "ghaghra", "choli", "salwar"],
    targets: ["ethnic wear"],
    displayHint: "Ethnic wear",
    departmentHint: "girls",
  },
  {
    triggers: ["dhoti", "sherwani", "kurta pajama", "kurta pyjama"],
    targets: ["ethnic wear"],
    displayHint: "Ethnic wear",
    departmentHint: "boys",
  },
  {
    triggers: ["jhabla"],
    targets: ["ethnic wear", "tops"],
    displayHint: "Baby tops",
    departmentHint: "baby-toddler",
  },
  {
    triggers: ["party wear", "party dress"],
    targets: ["dresses", "ethnic wear", "sets"],
    displayHint: "Dresses & Ethnic wear",
  },
  {
    triggers: [
      "night suit",
      "nightsuit",
      "nite suit",
      "nitesuit",
      "pyjama",
      "pajama",
      "sleepwear",
    ],
    targets: ["nightwear"],
    displayHint: "Nightwear",
  },
  {
    triggers: ["jacket", "sweater", "sweatshirt", "winter", "hoodie"],
    targets: ["outerwear"],
    displayHint: "Outerwear",
  },
  {
    triggers: ["coord", "set", "combo"],
    targets: ["sets", "set"],
    displayHint: "Sets",
  },
  {
    triggers: ["namkaran", "naamkaran", "naming"],
    targets: ["naming ceremony"],
    displayHint: "Naming ceremony",
  },
  {
    triggers: ["bday", "birthday", "1st birthday", "first bday"],
    targets: ["first birthday"],
    displayHint: "First birthday",
  },
  {
    triggers: [
      "diwali",
      "rakhi",
      "raksha bandhan",
      "eid",
      "holi",
      "christmas",
      "festival",
      "puja",
    ],
    targets: ["festive"],
    displayHint: "Festive",
  },
  {
    triggers: ["gift", "present", "hamper"],
    targets: ["gift shop", "gifts"],
    displayHint: "Gift shop",
  },
  {
    triggers: ["baby shower", "godh bharai"],
    targets: ["baby shower gifts"],
    displayHint: "Baby shower gifts",
  },
  {
    triggers: ["twins", "siblings", "matching", "brother sister"],
    targets: ["sibling matching"],
    displayHint: "Sibling matching",
  },
  {
    triggers: ["newborn", "new born", "infant"],
    targets: ["0-6 months", "0–6 months"],
    displayHint: "0–6 months",
  },
  {
    triggers: ["size", "measure", "measurement", "fit", "size chart"],
    targets: ["size finder"],
    displayHint: "Size finder",
  },
  {
    triggers: [
      "custom",
      "customise",
      "customize",
      "personalised",
      "personalized",
      "name",
      "embroidery",
      "made to measure",
    ],
    targets: ["customisation"],
    displayHint: "Customisation",
  },
  {
    triggers: ["return", "exchange", "refund"],
    targets: ["returns"],
    displayHint: "Returns & exchanges",
  },
  {
    triggers: ["cod", "cash on delivery", "delivery", "shipping charge"],
    targets: ["shipping"],
    displayHint: "Shipping",
  },
  {
    triggers: ["track", "order status", "where is my order"],
    targets: ["track order", "track your order"],
    displayHint: "Track your order",
  },
  {
    triggers: ["contact", "call", "whatsapp", "email", "help"],
    targets: ["contact"],
    displayHint: "Contact",
  },
  {
    triggers: [
      "muslin",
      "cotton",
      "organic",
      "fabric",
      "material",
      "wash",
      "care",
    ],
    targets: ["fabric & care", "fabric care"],
    displayHint: "Fabric & care",
  },
];

export const DEPARTMENT_WORDS: Record<
  string,
  "baby-toddler" | "girls" | "boys" | "gifting"
> = {
  baby: "baby-toddler",
  babies: "baby-toddler",
  toddler: "baby-toddler",
  toddlers: "baby-toddler",
  infant: "baby-toddler",
  newborn: "baby-toddler",
  girl: "girls",
  girls: "girls",
  boy: "boys",
  boys: "boys",
  gift: "gifting",
  gifts: "gifting",
  gifting: "gifting",
};

export const LOCAL_WORDS = new Set([
  "namkaran",
  "naamkaran",
  "godh bharai",
  "jhabla",
  "nite suit",
  "nitesuit",
]);

export const HELP_INTENT_WORDS = new Set([
  "size",
  "measure",
  "measurement",
  "fit",
  "chart",
  "return",
  "exchange",
  "refund",
  "cod",
  "delivery",
  "shipping",
  "track",
  "order",
  "status",
  "contact",
  "call",
  "whatsapp",
  "email",
  "help",
  "faq",
  "faqs",
  "story",
  "fabric",
  "care",
  "wash",
  "muslin",
  "cotton",
  "organic",
  "material",
  "custom",
  "customise",
  "customize",
  "personalised",
  "personalized",
  "embroidery",
]);
