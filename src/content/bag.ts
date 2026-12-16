export const bagContent = {
  empty: {
    title: "Your bag is empty",
    subtitle: "Little things you love will wait here.",
    continueShoppingLabel: "Continue shopping",
    continueShoppingHref: "/",
    signInLabel: "Sign in",
    addSamplesLabel: "Add sample items (preview)",
  },

  giftNote: {
    heading: "Sending a gift?",
    addLabel: "Add a free note",
    editLabel: "Edit gift note",
    placeholder: "Write a few words for the little one and their family",
    ariaLabel: "Gift note message",
    helpLine: "We'll tuck your note inside the parcel.",
    removeLabel: "Remove note",
  },

  coupon: {
    placeholder: "Coupon code",
    ariaLabel: "Coupon code",
    applyLabel: "Apply",
    appliedSeparator: "applied ·",
    removeAriaLabel: "Remove coupon",
  },

  trustRow: {
    ariaLabel: "Shopping assurances",
    returnsSuffix: "-day easy returns",
    returnsHref: "/returns",
    securePayment: "Secure payment",
    freeShipping: "Free shipping on prepaid orders",
  },

  pinCheck: {
    inlinePlaceholder: "Enter PIN code to check delivery",
    inlineButtonLabel: "CHECK",
    collapsibleTitle: "Check delivery",
    collapsibleSubtitle: "Enter your PIN code to check.",
    collapsiblePlaceholder: "6-digit PIN code",
    collapsibleButtonLabel: "Check",
    invalidPinMessage: "Please enter a valid 6-digit PIN code.",
    validPinMessage:
      "We deliver across India. Exact delivery dates will show here soon.",
  },

  removeSheet: {
    closeAriaLabel: "Close",
    title: "Remove from bag?",
    body: "Would you like to save it to your wishlist instead?",
    removeLabel: "REMOVE",
    moveToWishlistLabel: "MOVE TO WISHLIST",
  },

  recommendations: {
    heading: "You may also like",
  },
} as const;

export type BagContent = typeof bagContent;
