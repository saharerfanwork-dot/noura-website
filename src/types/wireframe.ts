export type PageId = "home" | "try-now" | "features" | "science" | "league" | "privacy" | "download";

export type ThemeMode = "light" | "dark";

export type FidelityMode = "crafted" | "blueprint";

export type Orientation = "portrait" | "landscape";

export type DeviceCategory = "desktop" | "tablet" | "mobile";

export type ForcedUiState =
  | "default"
  | "desktop-dropdown"
  | "mobile-menu"
  | "download-modal"
  | "voice-listening"
  | "photo-result"
  | "diet-expanded";

export interface DevicePreset {
  id: string;
  label: string;
  shortLabel: string;
  category: DeviceCategory;
  width: number;
  height: number;
  canRotate: boolean;
  defaultOrientation: Orientation;
  osHint: string;
  note: string;
}

export interface StudioBridgeState {
  page: PageId;
  theme: ThemeMode;
  fidelity: FidelityMode;
  showAnnotations: boolean;
  forcedState: ForcedUiState;
}

export type BridgeMessage =
  | { type: "STUDIO_SYNC"; payload: StudioBridgeState }
  | { type: "STUDIO_JUMP_SECTION"; payload: { sectionId: string } }
  | { type: "SITE_PAGE_CHANGED"; payload: { page: PageId } }
  | { type: "SITE_THEME_CHANGED"; payload: { theme: ThemeMode } }
  | { type: "SITE_FORCED_STATE_CLEARED" }
  | { type: "SITE_READY" };
