import type { MetadataRoute } from "next";
import { asset } from "@/lib/asset";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cocomishri",
    short_name: "Cocomishri",
    description: "Sweet like Mishri. Soft like a hug.",
    start_url: asset("/"),
    scope: asset("/"),
    display: "browser",
    background_color: "#FCF8F2",
    theme_color: "#FCF8F2",
    icons: [
      {
        src: asset("/icons/icon-192.png"),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: asset("/icons/icon-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: asset("/icons/icon-maskable-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
