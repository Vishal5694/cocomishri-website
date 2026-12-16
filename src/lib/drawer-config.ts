import { getContent } from "@/content";
import type { DepartmentId, NavLink } from "@/lib/navigation";
import type { ImageKey } from "@/lib/images";
import type { DrawerImageKey } from "@/lib/drawer-images";

export interface DrawerTabItem {
  id: DepartmentId;
  label: string;
}

export interface DrawerPhotoTile {
  label: string;
  href: string;
  imageKey: DrawerImageKey;
}

export interface DrawerTabConfig {
  showHighlight: boolean;
  tiles: readonly DrawerPhotoTile[];
  ages: readonly NavLink[];
  categories: readonly NavLink[];
}

export interface DrawerOccasionCircle {
  label: string;
  href: string;
  imageKey: ImageKey;
}

export interface DrawerHighlightCard {
  id: "customisation" | "size-finder";
  title: string;
  subtitle: string;
  href: string;
  tone: "caramel" | "sage";
}

const drawerContent = getContent("siteChrome").drawer;

export const DRAWER_TABS: readonly DrawerTabItem[] = drawerContent.tabs;

export const DRAWER_HIGHLIGHT: NavLink = drawerContent.highlight;

export const DRAWER_TAB_CONTENT: Record<DepartmentId, DrawerTabConfig> =
  drawerContent.tabContent;

export const DRAWER_OCCASIONS: readonly DrawerOccasionCircle[] =
  drawerContent.occasions;

export const DRAWER_HIGHLIGHT_CARDS: readonly DrawerHighlightCard[] =
  drawerContent.highlightCards;

export const DRAWER_QUICK_BUTTONS = drawerContent.quickButtons;
