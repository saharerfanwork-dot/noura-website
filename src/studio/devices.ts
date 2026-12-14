import { DevicePreset } from "../types/wireframe";

export const DEVICE_PRESETS: DevicePreset[] = [
  {
    id: "large-desktop",
    label: "Large Desktop (Wide)",
    shortLabel: "Wide 1920",
    category: "desktop",
    width: 1920,
    height: 1080,
    canRotate: false,
    defaultOrientation: "landscape",
    osHint: "Windows / 27\" Wide Monitor",
    note: "2XL breakpoint — wide editorial container, spacious 12-col rhythm, max-w-[1320px] breathing room",
  },
  {
    id: "windows-desktop",
    label: "Windows Desktop",
    shortLabel: "Desktop 1440",
    category: "desktop",
    width: 1440,
    height: 900,
    canRotate: false,
    defaultOrientation: "landscape",
    osHint: "Windows 11 Standard Desktop",
    note: "XL breakpoint — full mega-dropdown navigation, split hero sandbox, 3-column bento & sticky narrative",
  },
  {
    id: "windows-laptop",
    label: "Windows Laptop (125% DPI)",
    shortLabel: "Laptop 1280",
    category: "desktop",
    width: 1280,
    height: 760,
    canRotate: false,
    defaultOrientation: "landscape",
    osHint: "Windows 13–15\" Laptop",
    note: "XL/LG transition — checks above-the-fold hero visibility on typical Windows laptops",
  },
  {
    id: "tablet-landscape",
    label: "Tablet Landscape",
    shortLabel: "Tablet Land",
    category: "tablet",
    width: 1024,
    height: 768,
    canRotate: true,
    defaultOrientation: "landscape",
    osHint: "Android Tablet / Poco Pad / iPad",
    note: "LG breakpoint — compact desktop nav with touch-friendly hit targets & 2-col grids",
  },
  {
    id: "tablet-portrait",
    label: "Tablet Portrait",
    shortLabel: "Tablet Port",
    category: "tablet",
    width: 768,
    height: 1024,
    canRotate: true,
    defaultOrientation: "portrait",
    osHint: "Android Tablet / iPad Portrait",
    note: "MD breakpoint — hybrid nav, stacked editorial hero + sandbox, balanced 2-column feature bento",
  },
  {
    id: "android-standard",
    label: "Android Standard (Pixel 7)",
    shortLabel: "Android 412",
    category: "mobile",
    width: 412,
    height: 915,
    canRotate: true,
    defaultOrientation: "portrait",
    osHint: "Android 16 — Pixel 7 / Galaxy",
    note: "Mobile XS — RTL slide-out drawer, sticky thumb-zone bottom CTA pill, single-col cards",
  },
  {
    id: "android-galaxy-a26",
    label: "Android Mid (Galaxy A26)",
    shortLabel: "Galaxy 384",
    category: "mobile",
    width: 384,
    height: 832,
    canRotate: true,
    defaultOrientation: "portrait",
    osHint: "Samsung Galaxy A26 (384dp)",
    note: "Matches Noura's real QA test device (SM-A266B, 384 logical px wide)",
  },
  {
    id: "small-mobile",
    label: "Small Mobile Screen",
    shortLabel: "Small 360",
    category: "mobile",
    width: 360,
    height: 640,
    canRotate: true,
    defaultOrientation: "portrait",
    osHint: "Compact Android (360×640)",
    note: "Stress test — compact typography scale, zero horizontal overflow, full touch ergonomics",
  },
];

export function getBreakpointBadge(width: number): {
  code: string;
  label: string;
  color: string;
} {
  if (width >= 1536) return { code: "2XL", label: "≥ 1536px", color: "#0D424D" };
  if (width >= 1280) return { code: "XL", label: "1280–1535px", color: "#1B7FA8" };
  if (width >= 1024) return { code: "LG", label: "1024–1279px", color: "#5E7C4C" };
  if (width >= 768) return { code: "MD", label: "768–1023px", color: "#5B5BD6" };
  if (width >= 640) return { code: "SM", label: "640–767px", color: "#D6457A" };
  return { code: "XS", label: "< 640px", color: "#FF8F00" };
}
