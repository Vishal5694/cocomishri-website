import type * as React from "react";

export interface ImageFocus {
  x: number;
  y: number;
}

export function cropStyle(
  focus?: ImageFocus,
  zoom = 1,
  defaultFocus: ImageFocus = { x: 50, y: 40 }
): React.CSSProperties {
  const x = focus?.x ?? defaultFocus.x;
  const y = focus?.y ?? defaultFocus.y;
  return {
    objectPosition: `${x}% ${y}%`,
    transform: `scale(${zoom})`,
    transformOrigin: `${x}% ${y}%`,
  };
}
