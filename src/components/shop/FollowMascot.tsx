"use client";

import * as React from "react";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/utils";

interface FollowMascotProps {
  heroRef: React.RefObject<HTMLElement | null>;
  className?: string;
}

const SPARKLE_COLORS = ["#D4917F", "#8A4F1E", "#FCF8F2"] as const;
const MAX_SPARKLES = 10;

export function FollowMascot({ heroRef, className }: FollowMascotProps) {
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const hero = heroRef.current;
    const el = imgRef.current;
    if (!hero || !el) return;

    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId: number | null = null;
    let touchReturnTimer: number | null = null;
    let isFollowing = false;
    let curX = 0;
    let curY = 0;
    let targetX = 0;
    let targetY = 0;
    let rot = 0;
    let scale = 1;
    let lastSparkleAt = 0;
    const activeSparkles: SVGSVGElement[] = [];

    const clearSparkles = () => {
      while (activeSparkles.length > 0) {
        activeSparkles.pop()?.remove();
      }
    };

    const spawnSparkle = (xInHero: number, yInHero: number) => {
      if (activeSparkles.length >= MAX_SPARKLES) {
        activeSparkles.shift()?.remove();
      }
      const size = 8 + Math.random() * 4;
      const color =
        SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", String(size));
      svg.setAttribute("height", String(size));
      svg.setAttribute("aria-hidden", "true");
      svg.style.position = "absolute";
      svg.style.left = `${xInHero - size / 2}px`;
      svg.style.top = `${yInHero - size / 2}px`;
      svg.style.pointerEvents = "none";
      svg.style.zIndex = "20";
      svg.style.color = color;

      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      path.setAttribute(
        "d",
        "M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z",
      );
      path.setAttribute("fill", "currentColor");
      svg.appendChild(path);
      hero.appendChild(svg);
      activeSparkles.push(svg);

      const anim = svg.animate(
        [
          { opacity: 0.95, transform: "scale(1)" },
          { opacity: 0, transform: "scale(0.25)" },
        ],
        { duration: 600, easing: "ease-out", fill: "forwards" },
      );
      anim.onfinish = () => {
        svg.remove();
        const idx = activeSparkles.indexOf(svg);
        if (idx !== -1) activeSparkles.splice(idx, 1);
      };
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      curX = 0;
      curY = 0;
      rot = 0;
      scale = 1;
      el.style.transform = "";
      el.style.willChange = "";
      el.style.animation = "";
    };

    const tick = () => {
      const nextX = curX + (targetX - curX) * 0.12;
      const nextY = curY + (targetY - curY) * 0.12;
      const vx = nextX - curX;
      const vy = nextY - curY;
      curX = nextX;
      curY = nextY;

      const speed = Math.hypot(vx, vy);
      const targetRot = isFollowing
        ? Math.max(-12, Math.min(12, vx * 1.4))
        : 0;
      rot += (targetRot - rot) * 0.18;

      const targetScale = isFollowing && speed > 6 ? 1.06 : 1;
      scale += (targetScale - scale) * 0.2;

      el.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      if (isFollowing && speed > 4) {
        const now = performance.now();
        if (now - lastSparkleAt > 45) {
          lastSparkleAt = now;
          const heroRect = hero.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          spawnSparkle(
            elRect.left - heroRect.left + elRect.width / 2,
            elRect.top - heroRect.top + elRect.height / 2,
          );
        }
      }

      const settled =
        !isFollowing &&
        Math.abs(curX) < 0.25 &&
        Math.abs(curY) < 0.25 &&
        Math.abs(rot) < 0.15 &&
        Math.abs(scale - 1) < 0.002;

      if (settled) {
        stopLoop();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      el.style.willChange = "transform";
      el.style.animation = "none";
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const setTargetFromViewport = (desiredCenterX: number, desiredCenterY: number) => {
      if (el.offsetWidth === 0 || el.offsetHeight === 0) return;

      const heroRect = hero.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const elW = elRect.width;
      const elH = elRect.height;

      const homeCenterX = elRect.left - curX + elW / 2;
      const homeCenterY = elRect.top - curY + elH / 2;

      const headerBottom =
        document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      const minTop = Math.max(heroRect.top + 4, headerBottom + 4);

      const clampedCenterX = Math.max(
        heroRect.left + elW / 2 + 8,
        Math.min(heroRect.right - elW / 2 - 8, desiredCenterX),
      );
      const clampedCenterY = Math.max(
        minTop + elH / 2,
        Math.min(heroRect.bottom - elH / 2 - 4, desiredCenterY),
      );

      targetX = clampedCenterX - homeCenterX;
      targetY = clampedCenterY - homeCenterY;
      isFollowing = true;
      startLoop();
    };

    const returnHome = () => {
      isFollowing = false;
      targetX = 0;
      targetY = 0;
      if (rafId !== null || Math.abs(curX) > 0.25 || Math.abs(curY) > 0.25) {
        startLoop();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (el.offsetWidth === 0) return;
      const elRect = el.getBoundingClientRect();
      setTargetFromViewport(
        e.clientX + 24 + elRect.width / 2,
        e.clientY + 24 + elRect.height / 2,
      );
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      returnHome();
    };

    const onTouch = (e: TouchEvent) => {
      if (el.offsetWidth === 0) return;
      const touch = e.touches[0];
      if (!touch) return;
      if (touchReturnTimer !== null) {
        window.clearTimeout(touchReturnTimer);
        touchReturnTimer = null;
      }
      setTargetFromViewport(touch.clientX, touch.clientY - 70);
    };

    const onTouchEnd = () => {
      if (!isFollowing) return;
      if (touchReturnTimer !== null) window.clearTimeout(touchReturnTimer);
      touchReturnTimer = window.setTimeout(() => {
        touchReturnTimer = null;
        returnHome();
      }, 600);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0] && !entries[0].isIntersecting) {
          isFollowing = false;
          targetX = 0;
          targetY = 0;
          stopLoop();
          clearSparkles();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(hero);

    hero.addEventListener("pointermove", onPointerMove, { passive: true });
    hero.addEventListener("pointerleave", onPointerLeave, { passive: true });
    hero.addEventListener("touchstart", onTouch, { passive: true });
    hero.addEventListener("touchmove", onTouch, { passive: true });
    hero.addEventListener("touchend", onTouchEnd, { passive: true });
    hero.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      io.disconnect();
      if (touchReturnTimer !== null) window.clearTimeout(touchReturnTimer);
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
      hero.removeEventListener("touchstart", onTouch);
      hero.removeEventListener("touchmove", onTouch);
      hero.removeEventListener("touchend", onTouchEnd);
      hero.removeEventListener("touchcancel", onTouchEnd);
      stopLoop();
      clearSparkles();
    };
  }, [heroRef]);

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      ref={imgRef}
      src={asset("/brand/mascot.svg")}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("cm-mascot-float pointer-events-none select-none", className)}
    />
  );
}
