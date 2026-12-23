import React from "react";
import { FactIllustrationId } from "../../../data/shortFacts/dailyDoseTypes";

interface FactIllustrationProps {
  id: FactIllustrationId;
  strokeColor?: string;
  accentColor?: string;
  className?: string;
}

/**
 * Clean, friendly, duotone rounded line-art SVG emblems inspired by
 * Healthline Daily Dose / visual health story cards. Each topic receives a
 * clear, instantly recognizable symbol with zero external network overhead.
 */
export const FactIllustration: React.FC<FactIllustrationProps> = ({
  id,
  strokeColor = "#1F2041",
  accentColor = "#FE8B03",
  className = "h-20 w-20",
}) => {
  const s = {
    stroke: strokeColor,
    strokeWidth: 2.3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const softFill = "rgba(255,255,255,0.72)";

  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      {id === "calcium-bone" && (
        <g>
          <path
            d="M27 65c-4 3-9-1-8-6-5-1-6-7-2-10l28-28c3-4 9-3 10 2 5-1 9 4 6 8-3 4-7 4-9 2L31 54c2 2 2 8-4 11z"
            fill={softFill}
            {...s}
          />
          <path
            d="M52 44l14-5 14 5v12c0 10-7 16-14 20-7-4-14-10-14-20V44z"
            fill={softFill}
            {...s}
          />
          <text
            x="66"
            y="62"
            textAnchor="middle"
            fill={strokeColor}
            fontSize="14"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            Ca
          </text>
        </g>
      )}

      {id === "vitamin-d-sun" && (
        <g>
          <circle cx="48" cy="48" r="19" fill={softFill} {...s} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="48"
              y1="14"
              x2="48"
              y2="22"
              transform={`rotate(${deg} 48 48)`}
              stroke={accentColor}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ))}
          <text
            x="48"
            y="54"
            textAnchor="middle"
            fill={strokeColor}
            fontSize="18"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            D
          </text>
        </g>
      )}

      {id === "vitamin-b12" && (
        <g>
          <rect
            x="22"
            y="30"
            width="52"
            height="36"
            rx="18"
            fill={softFill}
            {...s}
          />
          <line x1="48" y1="30" x2="48" y2="66" {...s} opacity={0.35} />
          <text
            x="48"
            y="54"
            textAnchor="middle"
            fill={strokeColor}
            fontSize="16"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            B12
          </text>
          <circle cx="71" cy="24" r="5" fill={accentColor} />
        </g>
      )}

      {id === "vitamin-c-citrus" && (
        <g>
          <circle cx="48" cy="48" r="28" fill={softFill} {...s} />
          <circle cx="48" cy="48" r="21" stroke={accentColor} strokeWidth="2.2" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="48"
              y1="48"
              x2="48"
              y2="29"
              transform={`rotate(${deg} 48 48)`}
              {...s}
              strokeWidth={1.8}
            />
          ))}
          <circle cx="48" cy="48" r="4" fill={accentColor} />
        </g>
      )}

      {id === "iron-drop" && (
        <g>
          <path
            d="M48 16c0 0-24 26-24 44a24 24 0 0 0 48 0c0-18-24-44-24-44z"
            fill={softFill}
            {...s}
          />
          <text
            x="48"
            y="64"
            textAnchor="middle"
            fill={strokeColor}
            fontSize="18"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            Fe
          </text>
          <circle cx="38" cy="48" r="3" fill={accentColor} opacity={0.7} />
        </g>
      )}

      {id === "magnesium-seed" && (
        <g>
          <path
            d="M48 76c16-4 28-18 28-40C56 36 42 48 48 76z"
            fill={softFill}
            {...s}
          />
          <path
            d="M48 76c-16-4-28-18-28-40 20 0 34 12 28 40z"
            fill={softFill}
            {...s}
          />
          <text
            x="48"
            y="30"
            textAnchor="middle"
            fill={accentColor}
            fontSize="15"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            Mg
          </text>
        </g>
      )}

      {id === "potassium-banana" && (
        <g>
          <path
            d="M28 66c18 10 40-2 42-28 0-6-3-10-6-10 0 18-14 34-34 32-3 0-5 4-2 6z"
            fill={softFill}
            {...s}
          />
          <text
            x="38"
            y="40"
            textAnchor="middle"
            fill={accentColor}
            fontSize="18"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            K
          </text>
        </g>
      )}

      {id === "zinc-shield" && (
        <g>
          <path
            d="M48 16l26 10v22c0 18-11 28-26 34-15-6-26-16-26-34V26l26-10z"
            fill={softFill}
            {...s}
          />
          <text
            x="48"
            y="55"
            textAnchor="middle"
            fill={strokeColor}
            fontSize="18"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            Zn
          </text>
        </g>
      )}

      {id === "folate-leaf" && (
        <g>
          <path
            d="M24 72c0-30 22-48 50-48-2 28-20 50-50 48z"
            fill={softFill}
            {...s}
          />
          <path d="M24 72L58 38" {...s} stroke={accentColor} />
          <path d="M40 56l2-10M48 48l10-2" {...s} strokeWidth={1.8} />
        </g>
      )}

      {id === "omega-fish" && (
        <g>
          <path
            d="M18 48c10-18 32-20 48-4l12-10v28L66 52c-16 16-38 14-48-4z"
            fill={softFill}
            {...s}
          />
          <circle cx="32" cy="44" r="2.6" fill={strokeColor} />
          <path d="M48 39c-3 6-3 12 0 18" {...s} stroke={accentColor} />
        </g>
      )}

      {id === "pill-timing" && (
        <g>
          <circle cx="48" cy="48" r="26" fill={softFill} {...s} />
          <path d="M48 32v16l10 6" {...s} stroke={accentColor} strokeWidth={3} />
          <rect
            x="56"
            y="58"
            width="24"
            height="12"
            rx="6"
            transform="rotate(-35 68 64)"
            fill="#fff"
            {...s}
          />
        </g>
      )}

      {id === "supplement-note" && (
        <g>
          <rect x="30" y="28" width="36" height="46" rx="8" fill={softFill} {...s} />
          <rect x="35" y="20" width="26" height="8" rx="3" fill={softFill} {...s} />
          <line x1="48" y1="44" x2="48" y2="58" stroke={accentColor} strokeWidth={3} strokeLinecap="round" />
          <line x1="41" y1="51" x2="55" y2="51" stroke={accentColor} strokeWidth={3} strokeLinecap="round" />
        </g>
      )}

      {id === "milk-sesame" && (
        <g>
          <path d="M32 30l4-10h16l4 10v40a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V30z" fill={softFill} {...s} />
          <line x1="32" y1="42" x2="56" y2="42" {...s} stroke={accentColor} />
          <circle cx="70" cy="60" r="8" fill={softFill} {...s} />
          <circle cx="66" cy="46" r="3" fill={accentColor} />
          <circle cx="74" cy="44" r="2.2" fill={strokeColor} />
        </g>
      )}

      {id === "egg-plate" && (
        <g>
          <ellipse cx="48" cy="50" rx="30" ry="26" fill={softFill} {...s} />
          <circle cx="48" cy="50" r="11" fill={accentColor} opacity={0.85} />
          <circle cx="48" cy="50" r="11" {...s} />
          <circle cx="44" cy="46" r="2.5" fill="#fff" />
        </g>
      )}

      {id === "fiber-bowl" && (
        <g>
          <path d="M20 48h56c-2 18-14 28-28 28s-26-10-28-28z" fill={softFill} {...s} />
          <path d="M30 46c0-10 8-16 14-12M48 46c0-14 8-22 14-14M38 46c2-12 10-18 16-12" {...s} stroke={accentColor} />
          <line x1="34" y1="76" x2="62" y2="76" {...s} />
        </g>
      )}

      {id === "avocado-fat" && (
        <g>
          <path
            d="M48 18c-14 0-24 18-24 34a24 24 0 0 0 48 0c0-16-10-34-24-34z"
            fill={softFill}
            {...s}
          />
          <circle cx="48" cy="54" r="11" fill={accentColor} opacity={0.75} />
          <circle cx="48" cy="54" r="11" {...s} />
        </g>
      )}

      {id === "breakfast-apple" && (
        <g>
          <path
            d="M48 32c-10-6-26-2-26 16 0 18 12 28 20 28 3 0 5-2 6-2s3 2 6 2c8 0 20-10 20-28 0-18-16-22-26-16z"
            fill={softFill}
            {...s}
          />
          <path d="M48 32c0-8 4-14 10-14" {...s} />
          <path d="M48 26c-6-6-12-4-12-4s0 8 12 4z" fill={accentColor} opacity={0.8} />
        </g>
      )}

      {id === "protein-bowl" && (
        <g>
          <circle cx="48" cy="48" r="28" fill={softFill} {...s} />
          <circle cx="48" cy="48" r="19" {...s} strokeDasharray="4 4" stroke={accentColor} />
          <text
            x="48"
            y="55"
            textAnchor="middle"
            fill={strokeColor}
            fontSize="16"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
          >
            PRO
          </text>
        </g>
      )}

      {id === "salt-shaker" && (
        <g>
          <path d="M36 36h24l4 36H32l4-36z" fill={softFill} {...s} />
          <path d="M36 36a12 10 0 0 1 24 0" fill={softFill} {...s} />
          <circle cx="43" cy="21" r="1.8" fill={accentColor} />
          <circle cx="49" cy="18" r="1.8" fill={accentColor} />
          <circle cx="55" cy="22" r="1.8" fill={accentColor} />
        </g>
      )}

      {id === "digestion-gut" && (
        <g>
          <path
            d="M32 24h28a10 10 0 0 1 0 20H36a10 10 0 0 0 0 20h28a8 8 0 0 1 0 16H40"
            {...s}
            strokeWidth={5}
            stroke={accentColor}
            opacity={0.45}
          />
          <path
            d="M32 24h28a10 10 0 0 1 0 20H36a10 10 0 0 0 0 20h28a8 8 0 0 1 0 16H40"
            {...s}
          />
        </g>
      )}

      {id === "coffee-moon" && (
        <g>
          <path d="M26 42h36v18a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14V42z" fill={softFill} {...s} />
          <path d="M62 46h6a6 6 0 0 1 0 12h-6" {...s} />
          <path d="M38 34c0-5 4-6 4-10M48 34c0-5 4-6 4-10" {...s} stroke={accentColor} />
          <path d="M72 22a9 9 0 1 0 8 12 7 7 0 0 1-8-12z" fill={softFill} {...s} />
        </g>
      )}

      {id === "phone-night" && (
        <g>
          <rect x="30" y="18" width="36" height="60" rx="8" fill={softFill} {...s} />
          <line x1="43" y1="70" x2="53" y2="70" {...s} />
          <path d="M70 30c6 4 6 14 0 18M76 24c10 8 10 22 0 30" {...s} stroke={accentColor} />
        </g>
      )}

      {id === "sleep-pillow" && (
        <g>
          <path d="M58 22a24 24 0 1 0 18 40 20 20 0 1 1-18-40z" fill={softFill} {...s} />
          <circle cx="66" cy="30" r="3" fill={accentColor} />
          <circle cx="76" cy="40" r="2" fill={accentColor} />
        </g>
      )}

      {id === "nap-clock" && (
        <g>
          <circle cx="48" cy="50" r="26" fill={softFill} {...s} />
          <path d="M48 50V34M48 50l10 6" {...s} stroke={accentColor} strokeWidth={3} />
          <path d="M26 24l10-6M70 24l-10-6" {...s} />
        </g>
      )}

      {id === "sun-morning" && (
        <g>
          <path d="M18 62h60" {...s} />
          <path d="M28 62a20 20 0 0 1 40 0" fill={softFill} {...s} />
          <path d="M48 24v8M28 34l5 5M68 34l-5 5" {...s} stroke={accentColor} strokeWidth={3} />
        </g>
      )}

      {id === "walking-steps" && (
        <g>
          <ellipse cx="36" cy="40" rx="9" ry="15" transform="rotate(-10 36 40)" fill={softFill} {...s} />
          <ellipse cx="38" cy="60" rx="6" ry="5" fill={accentColor} opacity={0.75} />
          <ellipse cx="62" cy="34" rx="9" ry="15" transform="rotate(10 62 34)" fill={softFill} {...s} />
          <ellipse cx="60" cy="54" rx="6" ry="5" fill={accentColor} opacity={0.75} />
        </g>
      )}

      {id === "post-meal-walk" && (
        <g>
          <circle cx="32" cy="50" r="14" fill={softFill} {...s} />
          <path d="M52 50h22m-8-8l8 8-8 8" {...s} stroke={accentColor} strokeWidth={3} />
          <circle cx="32" cy="50" r="6" {...s} strokeWidth={1.6} />
        </g>
      )}

      {id === "dumbbell" && (
        <g>
          <line x1="28" y1="48" x2="68" y2="48" {...s} strokeWidth={4} />
          <rect x="18" y="34" width="10" height="28" rx="4" fill={softFill} {...s} />
          <rect x="68" y="34" width="10" height="28" rx="4" fill={softFill} {...s} />
          <rect x="28" y="40" width="6" height="16" rx="2" fill={accentColor} />
          <rect x="62" y="40" width="6" height="16" rx="2" fill={accentColor} />
        </g>
      )}

      {id === "chair-timer" && (
        <g>
          <path d="M28 24v28h32v22M28 52H24M32 52v22" {...s} />
          <circle cx="64" cy="32" r="14" fill={softFill} {...s} />
          <path d="M64 24v8l5 4" {...s} stroke={accentColor} />
        </g>
      )}

      {id === "stretch-body" && (
        <g>
          <circle cx="48" cy="24" r="7" fill={softFill} {...s} />
          <path d="M48 31v22M48 36l-18-8M48 36l18-8M48 53l-14 21M48 53l14 21" {...s} />
          <circle cx="72" cy="26" r="3" fill={accentColor} />
        </g>
      )}

      {id === "cycle-lunar" && (
        <g>
          <circle cx="48" cy="48" r="28" {...s} strokeDasharray="6 5" opacity={0.5} />
          <path d="M48 20a28 28 0 0 1 28 28" stroke={accentColor} strokeWidth={4} strokeLinecap="round" />
          <circle cx="48" cy="48" r="13" fill={softFill} {...s} />
          <circle cx="76" cy="48" r="4.5" fill={accentColor} />
        </g>
      )}

      {id === "period-care" && (
        <g>
          <rect x="24" y="28" width="48" height="44" rx="10" fill={softFill} {...s} />
          <line x1="24" y1="42" x2="72" y2="42" {...s} />
          <path d="M36 22v10M60 22v10" {...s} />
          <path d="M48 50c0 0-8 9-8 14a8 8 0 0 0 16 0c0-5-8-14-8-14z" fill={accentColor} opacity={0.8} />
        </g>
      )}

      {id === "water-glass" && (
        <g>
          <path d="M28 22h40l-6 52H34L28 22z" fill={softFill} {...s} />
          <path d="M31 48c8-5 24 5 34 0l-3 24H34l-3-24z" fill={accentColor} opacity={0.38} />
          <path d="M31 48c8-5 24 5 34 0" {...s} stroke={accentColor} />
        </g>
      )}

      {id === "urine-scale" && (
        <g>
          <rect x="20" y="34" width="12" height="32" rx="6" fill="#FEFCE8" {...s} />
          <rect x="36" y="34" width="12" height="32" rx="6" fill="#FEF08A" {...s} />
          <rect x="52" y="34" width="12" height="32" rx="6" fill="#FCD34D" {...s} />
          <rect x="68" y="34" width="12" height="32" rx="6" fill="#D97706" {...s} />
        </g>
      )}

      {id === "thermo-heat" && (
        <g>
          <path d="M42 22a6 6 0 0 1 12 0v32a12 12 0 1 1-12 0V22z" fill={softFill} {...s} />
          <circle cx="48" cy="64" r="6" fill={accentColor} />
          <line x1="48" y1="36" x2="48" y2="58" stroke={accentColor} strokeWidth={3} strokeLinecap="round" />
        </g>
      )}

      {id === "heart-pulse" && (
        <g>
          <path
            d="M48 74S20 56 20 36a15 15 0 0 1 28-7 15 15 0 0 1 28 7c0 20-28 38-28 38z"
            fill={softFill}
            {...s}
          />
          <path d="M28 48h10l5-10 8 18 5-8h12" {...s} stroke={accentColor} />
        </g>
      )}

      {id === "bp-gauge" && (
        <g>
          <circle cx="48" cy="50" r="26" fill={softFill} {...s} />
          <path d="M30 58a20 20 0 0 1 36 0" {...s} strokeWidth={1.8} opacity={0.4} />
          <path d="M48 52l12-12" {...s} stroke={accentColor} strokeWidth={3} />
          <circle cx="48" cy="52" r="4" fill={strokeColor} />
        </g>
      )}

      {id === "food-safety" && (
        <g>
          <rect x="28" y="18" width="40" height="60" rx="8" fill={softFill} {...s} />
          <line x1="28" y1="44" x2="68" y2="44" {...s} />
          <line x1="36" y1="30" x2="36" y2="38" {...s} stroke={accentColor} strokeWidth={3} />
          <line x1="36" y1="54" x2="36" y2="66" {...s} stroke={accentColor} strokeWidth={3} />
        </g>
      )}

      {id === "stress-breath" && (
        <g>
          <circle cx="48" cy="48" r="26" fill={softFill} {...s} opacity={0.65} />
          <circle cx="48" cy="48" r="16" stroke={accentColor} strokeWidth={2.5} />
          <path d="M34 48c4-8 24-8 28 0" {...s} />
          <circle cx="48" cy="48" r="4" fill={accentColor} />
        </g>
      )}

      {id === "brain-spark" && (
        <g>
          <path
            d="M46 26c-10-4-20 4-20 14-6 4-6 16 2 20 0 8 8 14 18 12V26z"
            fill={softFill}
            {...s}
          />
          <path
            d="M50 26c10-4 20 4 20 14 6 4 6 16-2 20 0 8-8 14-18 12V26z"
            fill={softFill}
            {...s}
          />
          <path d="M48 16v6M34 18l3 4M62 18l-3 4" {...s} stroke={accentColor} />
        </g>
      )}

      {id === "checkup-steth" && (
        <g>
          <path d="M28 24v20a16 16 0 0 0 32 0V24" {...s} />
          <path d="M44 60v6a12 12 0 0 0 24 0v-8" {...s} />
          <circle cx="68" cy="52" r="7" fill={softFill} {...s} />
          <circle cx="68" cy="52" r="3" fill={accentColor} />
        </g>
      )}

      {id === "tooth-bone" && (
        <g>
          <path
            d="M36 24c-8 0-14 8-12 20 2 10 8 28 12 28 4 0 4-16 12-16s8 16 12 16c4 0 10-18 12-28 2-12-4-20-12-20-6 0-8 4-12 4s-6-4-12-4z"
            fill={softFill}
            {...s}
          />
          <circle cx="64" cy="24" r="4" fill={accentColor} />
        </g>
      )}

      {id === "water-drop" && (
        <g>
          <path
            d="M48 16c0 0-24 26-24 44a24 24 0 0 0 48 0c0-18-24-44-24-44z"
            fill={softFill}
            {...s}
          />
          <path d="M36 56a12 12 0 0 0 12 12" {...s} stroke={accentColor} strokeWidth={3} />
        </g>
      )}
    </svg>
  );
};
