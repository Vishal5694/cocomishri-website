import { getContent } from "@/content";
import type { DepartmentSectionConfig } from "./department-sections-config";

const babyToddlerContent = getContent("home").babyToddler;

// LOCKED by owner, updated 2026-11-29. Do not change without written approval.
export const BABY_TODDLER_CONFIG = Object.freeze({
  id: babyToddlerContent.id,
  label: babyToddlerContent.label,
  ageLabel: babyToddlerContent.ageLabel,
  title: babyToddlerContent.title,
  line: babyToddlerContent.line,
  buttonText: babyToddlerContent.buttonText,
  href: babyToddlerContent.href,
  imageKey: babyToddlerContent.imageKey,
  phoneImageKey: babyToddlerContent.phoneImageKey,
  focusX: 30,
  focusY: 55,
  phoneFocusX: 30,
  phoneFocusY: 50,
  videoSrc: babyToddlerContent.videoSrc,
  photoSide: "left",
  background: "caramel-100",
  labelColor: "caramel-700",
  titleSizeDesktop: 44,
  titleSizeMobile: 30,
  sectionHeightDesktop: 86,
  animationOn: true,
}) as DepartmentSectionConfig;
