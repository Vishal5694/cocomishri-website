interface OccasionIconProps {
  slug: string;
  className?: string;
}

export function OccasionIcon({ slug, className }: OccasionIconProps) {
  const common = {
    width: 40,
    height: 40,
    viewBox: "0 0 40 40",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className,
  };

  switch (slug) {
    case "home":
      // House with a heart
      return (
        <svg {...common}>
          <path d="M8 19l12-10 12 10" />
          <path d="M12 17v14h16V17" />
          <path d="M20 27.5s-4.5-2.8-4.5-5.5a2.5 2.5 0 0 1 4.5-1.5 2.5 2.5 0 0 1 4.5 1.5c0 2.7-4.5 5.5-4.5 5.5z" />
        </svg>
      );
    case "first-birthday":
      // Cake
      return (
        <svg {...common}>
          <path d="M10 22h20v10H10z" />
          <path d="M10 26c2.5 2 5 2 7.5 0s5-2 7.5 0 3.5 1.5 5 0" />
          <line x1="20" y1="15" x2="20" y2="22" />
          <path d="M20 9c1.5 2 1.5 4 0 5-1.5-1-1.5-3 0-5z" />
        </svg>
      );
    case "baby-rituals":
      // Bowl
      return (
        <svg {...common}>
          <path d="M8 19h24c0 7-5 12-12 12S8 26 8 19z" />
          <path d="M14 31h12" />
          <path d="M16 14c0-2 2-3 2-5" />
          <path d="M22 14c0-2 2-3 2-5" />
        </svg>
      );
    case "diwali":
      // Diya
      return (
        <svg {...common}>
          <path d="M9 23c0 6 5 9 11 9s11-3 11-9H9z" />
          <path d="M20 10c2.5 3.5 2.5 6.5 0 8.5-2.5-2-2.5-5 0-8.5z" />
        </svg>
      );
    case "raksha-bandhan":
      // Rakhi
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="6" />
          <circle cx="20" cy="20" r="2" />
          <line x1="6" y1="20" x2="14" y2="20" />
          <line x1="26" y1="20" x2="34" y2="20" />
        </svg>
      );
    case "eid":
      // Crescent + star
      return (
        <svg {...common}>
          <path d="M24 10a10 10 0 1 0 6 18 8 8 0 0 1-6-18z" />
          <path d="M28 13v4M26 15h4" />
        </svg>
      );
    case "weddings":
      // Kalash
      return (
        <svg {...common}>
          <path d="M15 16h10l-1.5 3c3 2 4.5 5 3.5 9a8 8 0 0 1-14 0c-1-4 .5-7 3.5-9L15 16z" />
          <path d="M16 12c2 1 4 3 4 4s2-3 4-4" />
          <circle cx="20" cy="11" r="2.5" />
        </svg>
      );
    case "janmashtami":
      // Flute / peacock feather
      return (
        <svg {...common}>
          <line x1="8" y1="28" x2="30" y2="12" />
          <circle cx="29" cy="12" r="4" />
          <circle cx="15" cy="23" r="1" />
          <circle cx="19" cy="20" r="1" />
          <circle cx="23" cy="17" r="1" />
        </svg>
      );
    case "navratri-durga-puja":
      // Dandiya sticks
      return (
        <svg {...common}>
          <line x1="10" y1="30" x2="30" y2="10" />
          <line x1="10" y1="10" x2="30" y2="30" />
        </svg>
      );
    default:
      // Everyday comfort: cloud
      return (
        <svg {...common}>
          <path d="M12 27h16a5 5 0 0 0 .5-10A7 7 0 0 0 15 15a5 5 0 0 0-3 12z" />
        </svg>
      );
  }
}
