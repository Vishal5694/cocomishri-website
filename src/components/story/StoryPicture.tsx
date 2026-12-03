import Image from "next/image";
import { asset } from "@/lib/asset";
import {
  resolveStoryImage,
  type StoryImageKey,
} from "@/lib/story/story-images";
import { cn } from "@/lib/utils";

interface StoryPictureProps {
  imageKey: StoryImageKey;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export function StoryPicture({
  imageKey,
  sizes,
  priority = false,
  className,
  imgClassName,
  fill = true,
  width = 800,
  height = 1000,
}: StoryPictureProps) {
  const { src, alt } = resolveStoryImage(imageKey);

  if (!src) {
    return (
      <div
        className={cn(
          "bg-sand-100 flex items-center justify-center w-full h-full",
          className
        )}
      >
        <Image
          src={asset("/brand/mascot.svg")}
          alt={alt}
          width={96}
          height={96}
          className="w-20 h-20 object-contain opacity-80"
        />
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : "lazy"}
        className={cn("object-cover", imgClassName)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      className={cn("w-full h-full object-cover", imgClassName)}
    />
  );
}
