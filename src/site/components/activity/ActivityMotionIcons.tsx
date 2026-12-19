"use client";

import React, { useEffect, useState } from "react";
import { ActivityMotionKind } from "./activityData";

export const HERO_SPORT_SEQUENCE: {
  kind: ActivityMotionKind;
  labelFa: string;
}[] = [
  { kind: "running", labelFa: "دویدن" },
  { kind: "boxing", labelFa: "بوکس" },
  { kind: "cycling", labelFa: "دوچرخه‌سواری" },
  { kind: "yoga", labelFa: "یوگا" },
  { kind: "hiking", labelFa: "کوهنوردی" },
  { kind: "jump-rope", labelFa: "طناب زدن" },
  { kind: "squat", labelFa: "اسکات قدرتی" },
  { kind: "swimming", labelFa: "شنا" },
  { kind: "stretching", labelFa: "حرکت کششی" },
  { kind: "dancing", labelFa: "رقص" },
];

/**
 * Reusable Noura Stick-Figure Character System (viewBox 0 0 48 48).
 * One unified minimal line-art style (#0D424D primary body, #1B7FA8 accent limbs, #FE8B03 equipment/energy)
 * powering both the Hero 8-stage sequential multi-sport character and individual exercise cards.
 */
export const StickFigureRig: React.FC<{ kind: ActivityMotionKind }> = ({
  kind,
}) => {
  switch (kind) {
    case "walking":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Calm flat ground reference */}
          <path
            d="M11 41H37"
            stroke="#0D424D"
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />
          <g className="noura-walk-bob">
            {/* Upright relaxed head & spine (never leaning forward like running) */}
            <circle cx="24" cy="11" r="3.4" fill="#1B7FA8" />
            <path d="M24 15.5V27.5" stroke="#0D424D" strokeWidth="2.4" />
            {/* Relaxed natural arm swing */}
            <path
              d="M24 18L19 24.5"
              stroke="#0D424D"
              strokeWidth="2"
              className="noura-walk-arm-a"
            />
            <path
              d="M24 18L29 24.5"
              stroke="#1B7FA8"
              strokeWidth="2"
              className="noura-walk-arm-b"
            />
            {/* Gentle heel-toe alternating legs */}
            <path
              d="M24 27.5L19.5 35.5L17.5 40"
              stroke="#0D424D"
              strokeWidth="2.3"
              className="noura-walk-leg-a"
            />
            <path
              d="M24 27.5L28.5 35.5L30.5 40"
              stroke="#1B7FA8"
              strokeWidth="2.3"
              className="noura-walk-leg-b"
            />
          </g>
        </g>
      );

    case "running":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Speed motion streaks behind sprinter */}
          <path
            d="M6 20H14M4 25H13M7 30H14"
            stroke="#1B7FA8"
            strokeOpacity="0.58"
            strokeWidth="1.8"
            className="noura-run-trail"
          />
          <g className="noura-run-bob">
            {/* Forward leaning athletic posture */}
            <circle cx="30" cy="11.5" r="3.4" fill="#1B7FA8" />
            <path d="M28.5 16L23 27" stroke="#0D424D" strokeWidth="2.5" />
            {/* Pumping arms */}
            <path d="M27 18.5L35 21.5L39 17.5" stroke="#1B7FA8" strokeWidth="2.1" />
            <path d="M26 19.5L18.5 23L15.5 20" stroke="#0D424D" strokeWidth="2" />
            {/* Fast wide alternating running stride */}
            <path
              d="M23 27L31.5 32.5L29 40.5"
              stroke="#1B7FA8"
              strokeWidth="2.4"
              className="noura-run-leg-a"
            />
            <path
              d="M23 27L15 33L11.5 38"
              stroke="#0D424D"
              strokeWidth="2.4"
              className="noura-run-leg-b"
            />
          </g>
        </g>
      );

    case "jumping-jacks":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-jack-hop">
            <circle cx="24" cy="11" r="3.4" fill="#1B7FA8" />
            <path d="M24 15.5V27.5" stroke="#0D424D" strokeWidth="2.5" />
            {/* Symmetrical overhead sweeping arms */}
            <path
              d="M23 18.5L13 12.5"
              stroke="#1B7FA8"
              strokeWidth="2.2"
              className="noura-jack-arm-l"
            />
            <path
              d="M25 18.5L35 12.5"
              stroke="#FE8B03"
              strokeWidth="2.2"
              className="noura-jack-arm-r"
            />
            {/* Wide star-jump legs */}
            <path
              d="M23.5 27.5L16.5 39.5"
              stroke="#0D424D"
              strokeWidth="2.4"
              className="noura-jack-leg-l"
            />
            <path
              d="M24.5 27.5L31.5 39.5"
              stroke="#1B7FA8"
              strokeWidth="2.4"
              className="noura-jack-leg-r"
            />
          </g>
        </g>
      );

    case "hiking":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Sloped mountain ridge & peak */}
          <path
            d="M5 42L21 25L27 29L42 13L44 42Z"
            fill="#1B7FA8"
            fillOpacity="0.1"
          />
          <path
            d="M5 42L21 25L27 29L42 13"
            stroke="#0D424D"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          {/* Climber stepping upward on the mountain incline */}
          <g className="noura-hike-climb">
            <circle cx="24" cy="12.5" r="3.2" fill="#1B7FA8" />
            <path d="M23 16.5L19 26" stroke="#0D424D" strokeWidth="2.4" />
            {/* Climbing arm & trekking pole braced against slope */}
            <path d="M22 19L30 18.5L32 28.5" stroke="#FE8B03" strokeWidth="2" />
            <path d="M21 20L15 22" stroke="#0D424D" strokeWidth="2" />
            {/* Elevated front climbing step */}
            <path d="M19 26L27 26.5L26 32.5" stroke="#1B7FA8" strokeWidth="2.3" />
            <path d="M19 26L14 33.5L11.5 37.5" stroke="#0D424D" strokeWidth="2.3" />
          </g>
        </g>
      );

    case "jump-rope":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Rotating overhead-to-underfoot rope arc */}
          <g className="noura-rope-swing">
            <path
              d="M12.5 23.5Q24 46 35.5 23.5"
              stroke="#FE8B03"
              strokeWidth="2"
            />
          </g>
          {/* Jumping figure holding handles */}
          <g className="noura-rope-jump">
            <circle cx="24" cy="11.5" r="3.3" fill="#1B7FA8" />
            <path d="M24 16V27" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M24 18.5L16.5 22L12.5 23.5" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M24 18.5L31.5 22L35.5 23.5" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M24 27L20.5 35L21 38.5" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M24 27L27.5 35L27 38.5" stroke="#1B7FA8" strokeWidth="2.3" />
          </g>
        </g>
      );

    case "cycling":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Rear & Front rotating spoked wheels */}
          <g className="noura-wheel-spin">
            <circle cx="13" cy="33" r="6.8" stroke="#1B7FA8" strokeWidth="2" />
            <path
              d="M13 26.5V39.5M6.5 33H19.5"
              stroke="#1B7FA8"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          </g>
          <g className="noura-wheel-spin">
            <circle cx="35" cy="33" r="6.8" stroke="#1B7FA8" strokeWidth="2" />
            <path
              d="M35 26.5V39.5M28.5 33H41.5"
              stroke="#1B7FA8"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          </g>
          {/* Bicycle frame */}
          <path
            d="M13 33L21.5 24H31L35 33M21.5 24L23.5 33H13M29.5 21H33.5"
            stroke="#0D424D"
            strokeWidth="1.9"
          />
          {/* Rider leaning onto handlebars & pedaling */}
          <circle cx="26.5" cy="11.5" r="3" fill="#0D424D" />
          <path d="M24.5 15.5L19.5 22" stroke="#0D424D" strokeWidth="2.2" />
          <path d="M24 16.5L31 21" stroke="#1B7FA8" strokeWidth="2" />
          <path d="M19.5 22L24.5 27.5L23.5 33" stroke="#FE8B03" strokeWidth="2.2" />
        </g>
      );

    case "swimming":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-swim-glide">
            <circle cx="34" cy="16.5" r="3.1" fill="#0D424D" />
            <path d="M12 24L24.5 20.5L32 22.5" stroke="#0D424D" strokeWidth="2.4" />
            {/* Freestyle stroke arm reaching ahead */}
            <path d="M23.5 20.5L30 13.5L37 15.5" stroke="#1B7FA8" strokeWidth="2.1" />
            <path d="M12 24L7 22" stroke="#FE8B03" strokeWidth="2" />
          </g>
          {/* Undulating water waves */}
          <g className="noura-water-wave-a">
            <path
              d="M2 31 Q 8 27, 14 31 T 26 31 T 38 31 T 50 31 T 62 31"
              stroke="#1B7FA8"
              strokeWidth="2.2"
            />
          </g>
          <g className="noura-water-wave-b">
            <path
              d="M2 37 Q 8 34, 14 37 T 26 37 T 38 37 T 50 37 T 62 37"
              stroke="#38A3CC"
              strokeOpacity="0.65"
              strokeWidth="1.8"
            />
          </g>
        </g>
      );

    case "elliptical":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Machine base & flywheel */}
          <path d="M9 41H39" stroke="#0D424D" strokeOpacity="0.3" strokeWidth="2" />
          <circle cx="33" cy="36" r="4" stroke="#FE8B03" strokeWidth="1.8" />
          <path d="M17 40L25 36L33 36" stroke="#1B7FA8" strokeWidth="1.8" />
          {/* Reciprocating upright figure holding handles */}
          <g className="noura-walk-bob">
            <circle cx="23" cy="11" r="3.1" fill="#1B7FA8" />
            <path d="M23 15V26" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M23 18L31 19L33 32" stroke="#0D424D" strokeWidth="2" />
            <path d="M23 26L18 33.5L17 39.5" stroke="#0D424D" strokeWidth="2.2" className="noura-walk-leg-a" />
            <path d="M23 26L27 33L26 37.5" stroke="#1B7FA8" strokeWidth="2.2" className="noura-walk-leg-b" />
          </g>
        </g>
      );

    case "squat":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 41H37" stroke="#0D424D" strokeOpacity="0.18" strokeWidth="1.6" />
          <g className="noura-squat-drop">
            <circle cx="22" cy="12" r="3.3" fill="#1B7FA8" />
            {/* Straight torso lowering cleanly into squat */}
            <path d="M21 16.5L18.5 26" stroke="#0D424D" strokeWidth="2.5" />
            {/* Balance arms stretched forward */}
            <path d="M20.5 19L32 19" stroke="#FE8B03" strokeWidth="2.2" />
            {/* Deep knee bend */}
            <path d="M18.5 26L27.5 28.5L26 40" stroke="#1B7FA8" strokeWidth="2.4" />
            <path d="M18.5 26L15 32.5L17 40" stroke="#0D424D" strokeWidth="2.4" />
          </g>
        </g>
      );

    case "pushup":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 39H42" stroke="#0D424D" strokeOpacity="0.22" strokeWidth="1.8" />
          {/* Prone push-up posture lowering & raising chest */}
          <g className="noura-pushup-body">
            <circle cx="35" cy="21" r="3" fill="#1B7FA8" />
            {/* Body plank line from shoulders to toes */}
            <path d="M10 37L32 24" stroke="#0D424D" strokeWidth="2.6" />
            {/* Pressing arms planted on floor */}
            <path d="M31 24.5L35 31.5L34 38.5" stroke="#FE8B03" strokeWidth="2.3" />
          </g>
        </g>
      );

    case "plank":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 38H42" stroke="#0D424D" strokeOpacity="0.22" strokeWidth="1.8" />
          {/* Isometric forearm plank silhouette */}
          <circle cx="36" cy="24.5" r="3" fill="#1B7FA8" />
          <path d="M9 36.5L32.5 27.5" stroke="#0D424D" strokeWidth="2.6" />
          {/* Forearm resting on floor */}
          <path d="M32 28L33 36.5H39.5" stroke="#1B7FA8" strokeWidth="2.3" />
          {/* Subtle core engagement line */}
          <path
            d="M17 26.5H27"
            stroke="#FE8B03"
            strokeWidth="2.2"
            className="noura-plank-pulse"
          />
        </g>
      );

    case "lunge":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 41H40" stroke="#0D424D" strokeOpacity="0.18" strokeWidth="1.6" />
          <g className="noura-lunge-step">
            <circle cx="24" cy="11.5" r="3.2" fill="#1B7FA8" />
            <path d="M24 16V26.5" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M24 19L19 23.5M24 19L29 23.5" stroke="#1B7FA8" strokeWidth="2" />
            {/* Front 90-degree bent knee */}
            <path d="M24 26.5L33 27.5L33 40" stroke="#FE8B03" strokeWidth="2.4" />
            {/* Back dipping knee */}
            <path d="M24 26.5L16.5 34.5L12.5 40" stroke="#0D424D" strokeWidth="2.4" />
          </g>
        </g>
      );

    case "dumbbell":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="11" r="3.2" fill="#1B7FA8" />
          <path d="M24 15.5V28M20 40L24 28L28 40" stroke="#0D424D" strokeWidth="2.4" />
          {/* Dual controlled dumbbell curl arms */}
          <g className="noura-dumbbell-curl">
            <path d="M24 18.5L15 20V14" stroke="#1B7FA8" strokeWidth="2.1" />
            <path d="M24 18.5L33 20V14" stroke="#1B7FA8" strokeWidth="2.1" />
            <path d="M12.5 14H17.5" stroke="#FE8B03" strokeWidth="3" />
            <path d="M30.5 14H35.5" stroke="#FE8B03" strokeWidth="3" />
          </g>
        </g>
      );

    case "barbell":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-lift-motion">
            <path d="M9 17H39" stroke="#0D424D" strokeWidth="2.4" />
            <rect x="6.5" y="12" width="4" height="10" rx="1.4" fill="#1B7FA8" />
            <rect x="37.5" y="12" width="4" height="10" rx="1.4" fill="#1B7FA8" />
            <rect x="11.5" y="14" width="2.5" height="6" rx="1" fill="#FE8B03" />
            <rect x="34" y="14" width="2.5" height="6" rx="1" fill="#FE8B03" />
          </g>
          <circle cx="24" cy="23.5" r="3" fill="#0D424D" />
          <path
            d="M24 27.5V36M17.5 30L24 28.5L30.5 30M20 41.5L24 36L28 41.5"
            stroke="#0D424D"
            strokeWidth="2.2"
          />
        </g>
      );

    case "resistance":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="24" cy="11.5" r="3.2" fill="#1B7FA8" />
          <path d="M24 16V28M20 40L24 28L28 40" stroke="#0D424D" strokeWidth="2.4" />
          {/* Stretching elastic chest band */}
          <g className="noura-band-pull">
            <path d="M12 20.5H36" stroke="#FE8B03" strokeWidth="2.5" />
            <path d="M24 19L12 20.5M24 19L36 20.5" stroke="#1B7FA8" strokeWidth="2" />
            <circle cx="11.5" cy="20.5" r="1.8" fill="#0D424D" />
            <circle cx="36.5" cy="20.5" r="1.8" fill="#0D424D" />
          </g>
        </g>
      );

    case "yoga":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle
            cx="24"
            cy="24"
            r="17"
            stroke="#1B7FA8"
            strokeOpacity="0.2"
            strokeWidth="1.5"
            className="noura-yoga-breathe"
          />
          {/* Tree balance pose */}
          <g className="noura-yoga-breathe">
            <circle cx="24" cy="12" r="3.1" fill="#1B7FA8" />
            <path d="M24 16V28.5" stroke="#0D424D" strokeWidth="2.4" />
            {/* Arms raised gently */}
            <path d="M24 18C18 15 17 10 24 7.5C31 10 30 15 24 18" stroke="#1B7FA8" strokeWidth="2" />
            {/* Tree leg tucked */}
            <path d="M24 28.5V40" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M24 28.5L31 31.5L24 34" stroke="#FE8B03" strokeWidth="2.1" />
          </g>
        </g>
      );

    case "pilates":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 39H41" stroke="#0D424D" strokeOpacity="0.2" strokeWidth="1.6" />
          {/* Core V-sit hold */}
          <g className="noura-yoga-breathe">
            <circle cx="14.5" cy="18.5" r="3" fill="#1B7FA8" />
            <path d="M16 22.5L22.5 34.5L37 22" stroke="#0D424D" strokeWidth="2.5" />
            <path d="M19 26L30 25" stroke="#FE8B03" strokeWidth="2" />
          </g>
        </g>
      );

    case "stretching":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 40H36" stroke="#0D424D" strokeOpacity="0.16" strokeWidth="1.6" />
          <path d="M24 28L19.5 40M24 28L28.5 40" stroke="#0D424D" strokeWidth="2.3" />
          {/* Side/overhead bending torso */}
          <g className="noura-stretch-sway">
            <circle cx="24" cy="12" r="3.2" fill="#1B7FA8" />
            <path d="M24 28V16" stroke="#0D424D" strokeWidth="2.5" />
            <path d="M24 18C27 12 31 9 34 8" stroke="#FE8B03" strokeWidth="2.2" />
            <path d="M24 19L17 25" stroke="#1B7FA8" strokeWidth="2" />
          </g>
        </g>
      );

    case "football":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 40H42" stroke="#0D424D" strokeOpacity="0.18" strokeWidth="1.5" />
          {/* Kicking player */}
          <circle cx="16.5" cy="12" r="3.1" fill="#1B7FA8" />
          <path d="M16.5 16L15 27" stroke="#0D424D" strokeWidth="2.4" />
          <path d="M16 19L23 21.5M15.5 19.5L10.5 23.5" stroke="#1B7FA8" strokeWidth="2" />
          <path d="M15 27L13 39" stroke="#0D424D" strokeWidth="2.3" />
          <path
            d="M15 27L22.5 34.5L26 37"
            stroke="#1B7FA8"
            strokeWidth="2.3"
            className="noura-kick-leg"
          />
          {/* Distinct soccer ball kicking off in arc */}
          <g className="noura-ball-kick">
            <circle
              cx="27.5"
              cy="36"
              r="3.8"
              fill="#FFFFFF"
              stroke="#0D424D"
              strokeWidth="1.8"
            />
            <circle cx="27.5" cy="36" r="1.4" fill="#FE8B03" />
          </g>
        </g>
      );

    case "basketball":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Hoop */}
          <path d="M36 9V16M32 15H39" stroke="#0D424D" strokeWidth="2" />
          {/* Dribbling player */}
          <circle cx="16" cy="15" r="3" fill="#1B7FA8" />
          <path d="M16 19V29M16 29L13 39M16 29L20 39" stroke="#0D424D" strokeWidth="2.3" />
          <path d="M16 21L23 19" stroke="#1B7FA8" strokeWidth="2" />
          {/* Arcing basketball */}
          <g className="noura-ball-kick">
            <circle cx="25" cy="24" r="3.4" fill="#FE8B03" stroke="#0D424D" strokeWidth="1.5" />
          </g>
        </g>
      );

    case "volleyball":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-rope-jump">
            <circle cx="20" cy="17" r="3" fill="#1B7FA8" />
            <path d="M20 21V31M20 31L17 40M20 31L23.5 40" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M20 23L27 15" stroke="#1B7FA8" strokeWidth="2.1" />
          </g>
          <g className="noura-lift-motion">
            <circle cx="31.5" cy="12" r="3.6" fill="#FFFFFF" stroke="#FE8B03" strokeWidth="2" />
          </g>
        </g>
      );

    case "tennis":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="17" cy="13" r="3" fill="#1B7FA8" />
          <path d="M17 17V28M17 28L13 39M17 28L22 39" stroke="#0D424D" strokeWidth="2.3" />
          <g className="noura-swing-arm">
            <path d="M17 20L27 17" stroke="#0D424D" strokeWidth="2.1" />
            <ellipse cx="30.5" cy="14" rx="3.4" ry="4.4" stroke="#1B7FA8" strokeWidth="1.8" />
          </g>
          <circle cx="37" cy="12" r="2.2" fill="#FE8B03" className="noura-ball-kick" />
        </g>
      );

    case "badminton":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="17" cy="14" r="3" fill="#1B7FA8" />
          <path d="M17 18V29M17 29L13.5 40M17 29L22 40" stroke="#0D424D" strokeWidth="2.3" />
          <g className="noura-swing-arm">
            <path d="M17 20L27 14" stroke="#0D424D" strokeWidth="2" />
            <ellipse cx="30" cy="11.5" rx="3" ry="3.8" stroke="#1B7FA8" strokeWidth="1.6" />
          </g>
          {/* Shuttlecock cone */}
          <path d="M36 16L39 12L41 16Z" fill="#FE8B03" className="noura-ball-kick" />
        </g>
      );

    case "dancing":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-dance-sway">
            <circle cx="24" cy="11" r="3.2" fill="#FE8B03" />
            <path d="M24 15.5V27.5" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M24 18C18 14 14 15 12 10" stroke="#1B7FA8" strokeWidth="2.1" />
            <path d="M24 18C30 22 33 20 36 15" stroke="#1B7FA8" strokeWidth="2.1" />
            <path d="M24 27.5L17 36L15 40" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M24 27.5L31 35L35 39" stroke="#1B7FA8" strokeWidth="2.3" />
          </g>
        </g>
      );

    case "aerobics":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-jack-hop">
            <circle cx="24" cy="11" r="3.2" fill="#1B7FA8" />
            <path d="M24 15.5V27.5" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M24 18L15 13L18 9" stroke="#FE8B03" strokeWidth="2" />
            <path d="M24 18L33 13L30 9" stroke="#FE8B03" strokeWidth="2" />
            <path d="M24 27.5L23.5 40" stroke="#0D424D" strokeWidth="2.3" />
            {/* High knee lift */}
            <path d="M24 27.5L32 29L30 37" stroke="#1B7FA8" strokeWidth="2.3" />
          </g>
        </g>
      );

    case "treadmill":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 40H40M33 40L37 22H33" stroke="#0D424D" strokeOpacity="0.45" strokeWidth="2" />
          <g className="noura-run-bob">
            <circle cx="25" cy="11" r="3.2" fill="#1B7FA8" />
            <path d="M24 15L20 26.5" stroke="#0D424D" strokeWidth="2.4" />
            <path d="M23 18L31 20" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M20 26.5L28 32L26 38.5" stroke="#FE8B03" strokeWidth="2.2" className="noura-run-leg-a" />
            <path d="M20 26.5L13 33L11 38" stroke="#0D424D" strokeWidth="2.2" className="noura-run-leg-b" />
          </g>
        </g>
      );

    case "rowing":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 38H40" stroke="#0D424D" strokeOpacity="0.35" strokeWidth="2" />
          <g className="noura-row-pull">
            <circle cx="21" cy="16" r="3.1" fill="#1B7FA8" />
            <path d="M22 20L27 32L37 36" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M24 22L34 25" stroke="#FE8B03" strokeWidth="2.1" />
          </g>
        </g>
      );

    case "stairs":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 40H18V33H28V26H38" stroke="#0D424D" strokeOpacity="0.45" strokeWidth="2" />
          <g className="noura-climb-step">
            <circle cx="22" cy="12" r="3.1" fill="#1B7FA8" />
            <path d="M22 16V26" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M22 18.5L28 21" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M22 26L27 28V33" stroke="#FE8B03" strokeWidth="2.2" />
            <path d="M22 26L17 34V39" stroke="#0D424D" strokeWidth="2.2" />
          </g>
        </g>
      );

    case "climbing":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M35 8L38 40" stroke="#0D424D" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="3 3" />
          <g className="noura-climb-step">
            <circle cx="22" cy="13" r="3" fill="#1B7FA8" />
            <path d="M22 17V28" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M22 19L33 13" stroke="#FE8B03" strokeWidth="2" />
            <path d="M22 21L14 23" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M22 28L32 30L34 36" stroke="#1B7FA8" strokeWidth="2.2" />
            <path d="M22 28L16 36V41" stroke="#0D424D" strokeWidth="2.2" />
          </g>
        </g>
      );

    case "skating":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-swim-glide">
            <circle cx="26" cy="12" r="3.1" fill="#1B7FA8" />
            <path d="M25 16L21 27" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M24 19L33 21" stroke="#FE8B03" strokeWidth="2" />
            <path d="M21 27L28 36L32 37" stroke="#1B7FA8" strokeWidth="2.2" />
            <path d="M21 27L13 33L10 35" stroke="#0D424D" strokeWidth="2.2" />
          </g>
          <path d="M10 41H38" stroke="#1B7FA8" strokeOpacity="0.4" strokeWidth="1.5" />
        </g>
      );

    case "situp":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 38H41" stroke="#0D424D" strokeOpacity="0.25" strokeWidth="1.6" />
          <g className="noura-lunge-step">
            <circle cx="19" cy="20" r="3" fill="#1B7FA8" />
            <path d="M20 24L27 34L35 28L39 37" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M21 25L15 19" stroke="#FE8B03" strokeWidth="2" />
          </g>
        </g>
      );

    case "meditation":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <g className="noura-meditate-breathe">
            <circle cx="24" cy="15" r="3.3" fill="#1B7FA8" />
            <path d="M24 19.5V31" stroke="#0D424D" strokeWidth="2.3" />
            <path d="M24 22L17 29L21 32" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M24 22L31 29L27 32" stroke="#1B7FA8" strokeWidth="2" />
            <path d="M14 35C18 32 30 32 34 35" stroke="#FE8B03" strokeWidth="2.3" />
            <circle cx="24" cy="24" r="14" stroke="#1B7FA8" strokeOpacity="0.25" strokeWidth="1.2" />
          </g>
        </g>
      );

    case "table-tennis":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 35H39M24 31V35" stroke="#0D424D" strokeOpacity="0.45" strokeWidth="1.8" />
          <g className="noura-swing-arm">
            <circle cx="15" cy="19" r="4.5" fill="#FE8B03" fillOpacity="0.2" stroke="#FE8B03" strokeWidth="2" />
            <path d="M12 22.5L9 26.5" stroke="#0D424D" strokeWidth="2.2" />
          </g>
          <circle cx="32" cy="21" r="2.2" fill="#1B7FA8" className="noura-ball-kick" />
        </g>
      );

    case "boxing":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Heavy bag + jab */}
          <rect x="31" y="10" width="8" height="19" rx="3" stroke="#0D424D" strokeOpacity="0.45" strokeWidth="1.8" />
          <circle cx="16" cy="13" r="3.2" fill="#1B7FA8" />
          <path d="M16 17V29M16 29L11 40M16 29L22 40" stroke="#0D424D" strokeWidth="2.3" />
          <path d="M16 20L30 18" stroke="#FE8B03" strokeWidth="2.6" className="noura-box-punch" />
          <path d="M16 21L21 25" stroke="#1B7FA8" strokeWidth="2" />
        </g>
      );

    case "martial-arts":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="19" cy="12" r="3.2" fill="#1B7FA8" />
          <path d="M19 16L17 27" stroke="#0D424D" strokeWidth="2.4" />
          <path d="M18 19L11 16M18 19L26 17" stroke="#1B7FA8" strokeWidth="2" />
          <path d="M17 27L14 40" stroke="#0D424D" strokeWidth="2.4" />
          {/* High roundhouse kick */}
          <path d="M17 27L35 20" stroke="#FE8B03" strokeWidth="2.5" className="noura-kick-leg" />
        </g>
      );
  }
};

/**
 * Hero Multi-Sport Dynamic Character Animation:
 * Cycles smoothly and quickly across Running -> Jumping Jacks -> Stretching -> Hiking ->
 * Cycling -> Jump Rope -> Squats -> back to Running, inside one shared circular progress dial.
 */
export const ActivityHeroAnimation: React.FC<{
  progressPct: number;
}> = ({ progressPct }) => {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % HERO_SPORT_SEQUENCE.length);
    }, 1650);
    return () => window.clearInterval(id);
  }, []);

  const currentStage = HERO_SPORT_SEQUENCE[stepIdx];
  const r = 54;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, progressPct));
  const offset = circ * (1 - clamped / 100);

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <div
        data-hero-multisport-stage={currentStage.kind}
        className="relative flex h-36 w-36 items-center justify-center sm:h-40 sm:w-40"
        aria-hidden="true"
      >
        <svg viewBox="0 0 132 132" fill="none" className="h-full w-full">
          {/* Outer Progress Ring Track */}
          <circle
            cx="66"
            cy="66"
            r={r}
            stroke="#1B7FA8"
            strokeOpacity="0.16"
            strokeWidth="7"
          />
          <circle
            cx="66"
            cy="66"
            r={r}
            stroke="#1B7FA8"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 66 66)"
            className="transition-all duration-700 ease-out"
          />
          <circle cx="66" cy="12" r="3.5" fill="#FE8B03" />

          {/* Unified Stick-Figure Rig Centered Inside Progress Ring */}
          <g transform="translate(24 24) scale(1.75)">
            <StickFigureRig kind={currentStage.kind} />
          </g>
        </svg>
      </div>

      {/* Subtle Compact Movement Label */}
      <span
        data-hero-sport-label
        className="rounded-full border border-[#1B7FA8]/20 bg-white/90 px-3 py-0.5 text-[11px] font-black text-[#0D424D] shadow-xs"
      >
        {currentStage.labelFa}
      </span>
    </div>
  );
};

/**
 * Dedicated Exercise Selection Card Animated Icon using the shared StickFigureRig.
 */
export const SportMotionIcon: React.FC<{
  kind: ActivityMotionKind;
  className?: string;
}> = ({ kind, className = "h-11 w-11" }) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      data-sport-motion={kind}
      className={className}
      aria-hidden="true"
    >
      <StickFigureRig kind={kind} />
    </svg>
  );
};
