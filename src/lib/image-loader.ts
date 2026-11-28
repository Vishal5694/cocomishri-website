// When we move to Vercel, local images can use the default Next.js optimizer.
import { asset } from "./asset";

export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    const w = Math.min(width, 1920);
    const q = Math.min(quality ?? 60, 70);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    url.searchParams.set("w", String(w));
    url.searchParams.set("q", String(q));
    return url.toString();
  }
  return asset(src);
}
