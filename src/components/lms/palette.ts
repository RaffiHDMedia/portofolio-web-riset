/**
 * Bold Solid Color Blocks + Tactile 3D Tile Depth system.
 * Uses `border-0 border-b-[5px]`, subtle top inner highlight `shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]`,
 * and physical hover/press elevation (`hover:-translate-y-1 active:translate-y-0.5 active:border-b-2`).
 */
export type PaletteKey =
  | "yellow"
  | "coral"
  | "sky"
  | "mint"
  | "lavender"
  | "pink";

export interface SolidBlockTone {
  /** Full saturated solid fill + high-contrast text */
  block: string;
  /** Hover fill for interactive solid blocks */
  hover: string;
  /** Darker bottom lip (1 step darker than solid) */
  bottomEdge: string;
  /** Solid hex for SVG or dynamic indicators */
  hex: string;
}

export const SOLID_PALETTE: Record<PaletteKey, SolidBlockTone> = {
  yellow: {
    block: "bg-[#FFCA40] text-[#231E3E]",
    hover: "hover:bg-[#FFD35C]",
    bottomEdge: "border-b-[#C99100]",
    hex: "#FFCA40",
  },
  sky: {
    block: "bg-[#2563EB] text-white",
    hover: "hover:bg-[#1D4ED8]",
    bottomEdge: "border-b-[#1E3A8A]",
    hex: "#2563EB",
  },
  coral: {
    block: "bg-[#F95738] text-white",
    hover: "hover:bg-[#E84A2C]",
    bottomEdge: "border-b-[#B83016]",
    hex: "#F95738",
  },
  mint: {
    block: "bg-[#059669] text-white",
    hover: "hover:bg-[#047857]",
    bottomEdge: "border-b-[#064E3B]",
    hex: "#059669",
  },
  pink: {
    block: "bg-[#E11D74] text-white",
    hover: "hover:bg-[#C91666]",
    bottomEdge: "border-b-[#9D174D]",
    hex: "#E11D74",
  },
  lavender: {
    block: "bg-[#6D28D9] text-white",
    hover: "hover:bg-[#5B21B6]",
    bottomEdge: "border-b-[#4C1D95]",
    hex: "#6D28D9",
  },
};

export const CYCLE_KEYS: PaletteKey[] = [
  "sky",
  "coral",
  "mint",
  "lavender",
  "pink",
  "yellow",
];

/** Static 3D tile lip + subtle top specular highlight */
export const TILE_3D_STATIC =
  "border-0 border-b-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]";

/** Interactive 3D tactile tile: lifts on hover, presses down on click */
export const TACTILE_SOLID =
  "border-0 border-b-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-150 ease-out hover:-translate-y-1 active:translate-y-0.5 active:border-b-2 disabled:hover:translate-y-0 disabled:active:translate-y-0";

/** Clean solid white surface card on Warm Cream #FBF6EE canvas */
export const WHITE_CARD =
  "border-0 border-b-[5px] border-b-[#DDD3BE] bg-white text-[#231E3E] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:border-b-[#110E22] dark:bg-[#231E3E] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]";

/** Warm neutral solid 3D tile (#F5F0E6) for quiz options & interactive controls */
export const WARM_NEUTRAL_BLOCK =
  "border-0 border-b-[5px] border-b-[#D5CBB6] bg-[#F5F0E6] text-[#231E3E] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] transition-all duration-150 ease-out hover:-translate-y-1 hover:bg-[#EDE6D6] active:translate-y-0.5 active:border-b-2 disabled:hover:translate-y-0 disabled:active:translate-y-0 dark:border-b-[#19152E] dark:bg-[#2F2852] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] dark:hover:bg-[#393263]";

/** Solid warm gray (#EAE4D9) for locked badges — zero dashed borders */
export const LOCKED_SOLID_BLOCK =
  "border-0 border-b-[5px] border-b-[#CFC6B2] bg-[#EAE4D9] text-[#6E6556] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-b-[#19152E] dark:bg-[#2B2548] dark:text-[#9E96C4]";

/** Deep Indigo (#231E3E) primary dark 3D CTA button */
export const INDIGO_BTN =
  "border-0 border-b-[5px] border-b-[#110E22] bg-[#231E3E] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-[#2F2852] dark:border-b-[#C99100] dark:bg-[#FFCA40] dark:text-[#231E3E] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:hover:bg-[#FFD35C]";

/** Deep Indigo + Sunshine Yellow active navigation pill */
export const INDIGO_ACTIVE =
  "bg-[#231E3E] text-[#FFCA40] dark:bg-[#FFCA40] dark:text-[#231E3E]";

export function solidBlockClass(key: PaletteKey, interactive = true): string {
  const t = SOLID_PALETTE[key];
  return interactive
    ? `${TACTILE_SOLID} ${t.block} ${t.bottomEdge} ${t.hover}`
    : `${TILE_3D_STATIC} ${t.block} ${t.bottomEdge}`;
}
