"use client";

import React from "react";

type IngredientKind =
  | "celery"
  | "chicken"
  | "fish"
  | "tomato"
  | "carrot"
  | "broccoli"
  | "mushroom"
  | "potato"
  | "lemon"
  | "herbs";

interface FloatingItem {
  id: string;
  kind: IngredientKind;
  label: string;
  positionClass: string;
  sizeClass: string;
  animClass: string;
  delay: string;
  opacity: number;
  hideOnMobile?: boolean;
}

const FLOATING_ITEMS: FloatingItem[] = [
  {
    id: "ing-tomato",
    kind: "tomato",
    label: "گوجه‌فرنگی",
    positionClass: "top-2 left-[4%] sm:left-[6%]",
    sizeClass: "h-12 w-12 sm:h-16 sm:w-16",
    animClass: "noura-float-drift-a",
    delay: "-2s",
    opacity: 0.28,
  },
  {
    id: "ing-herbs",
    kind: "herbs",
    label: "سبزیجات تازه",
    positionClass: "top-3 left-[30%] sm:left-[26%]",
    sizeClass: "h-11 w-11 sm:h-14 sm:w-14",
    animClass: "noura-float-drift-b",
    delay: "-6s",
    opacity: 0.24,
    hideOnMobile: true,
  },
  {
    id: "ing-carrot",
    kind: "carrot",
    label: "هویج",
    positionClass: "top-[42%] left-[12%] sm:left-[15%]",
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20",
    animClass: "noura-float-drift-c",
    delay: "-4s",
    opacity: 0.26,
  },
  {
    id: "ing-chicken",
    kind: "chicken",
    label: "فیله مرغ",
    positionClass: "top-5 left-[44%] sm:left-[48%]",
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20",
    animClass: "noura-float-drift-a",
    delay: "-9s",
    opacity: 0.25,
    hideOnMobile: true,
  },
  {
    id: "ing-broccoli",
    kind: "broccoli",
    label: "بروکلی",
    positionClass: "bottom-3 left-[4%] sm:left-[5%]",
    sizeClass: "h-12 w-12 sm:h-16 sm:w-16",
    animClass: "noura-float-drift-b",
    delay: "-11s",
    opacity: 0.23,
  },
  {
    id: "ing-fish",
    kind: "fish",
    label: "ماهی",
    positionClass: "top-[44%] left-[34%] sm:left-[38%]",
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20",
    animClass: "noura-float-drift-c",
    delay: "-5s",
    opacity: 0.27,
    hideOnMobile: true,
  },
  {
    id: "ing-mushroom",
    kind: "mushroom",
    label: "قارچ",
    positionClass: "bottom-4 left-[22%] sm:left-[24%]",
    sizeClass: "h-11 w-11 sm:h-14 sm:w-14",
    animClass: "noura-float-drift-a",
    delay: "-13s",
    opacity: 0.24,
    hideOnMobile: true,
  },
  {
    id: "ing-lemon",
    kind: "lemon",
    label: "لیمو",
    positionClass: "bottom-2 left-[42%] sm:left-[46%]",
    sizeClass: "h-11 w-11 sm:h-15 sm:w-15",
    animClass: "noura-float-drift-b",
    delay: "-3s",
    opacity: 0.26,
  },
  {
    id: "ing-celery",
    kind: "celery",
    label: "کرفس",
    positionClass: "top-6 left-[58%] sm:left-[60%]",
    sizeClass: "h-12 w-12 sm:h-16 sm:w-16",
    animClass: "noura-float-drift-c",
    delay: "-8s",
    opacity: 0.2,
    hideOnMobile: true,
  },
  {
    id: "ing-potato",
    kind: "potato",
    label: "سیب‌زمینی",
    positionClass: "bottom-6 left-[56%] sm:left-[58%]",
    sizeClass: "h-11 w-11 sm:h-14 sm:w-14",
    animClass: "noura-float-drift-a",
    delay: "-15s",
    opacity: 0.21,
    hideOnMobile: true,
  },
];

const IngredientOutlineSvg: React.FC<{ kind: IngredientKind; className?: string }> = ({
  kind,
  className = "h-full w-full",
}) => {
  const common = {
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "#FE8B03",
    strokeWidth: 1.65,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (kind) {
    case "tomato":
      return (
        <svg {...common}>
          <path d="M32 16C20 16 12 24.5 12 35.5C12 46 20.5 53 32 53C43.5 53 52 46 52 35.5C52 24.5 44 16 32 16Z" />
          <path d="M32 16C31.5 11.5 33.5 9 36.5 7.5" />
          <path d="M32 16C27.5 13.5 23 15 20.5 18" />
          <path d="M32 16C36.5 13.5 41 15 43.5 18" />
          <path d="M32 16C30 19.5 27.5 21 25 22" />
          <path d="M32 16C34 19.5 36.5 21 39 22" />
          <path d="M20 29C18.5 32 18.5 36.5 20 40" strokeOpacity="0.6" />
        </svg>
      );

    case "carrot":
      return (
        <svg {...common}>
          <path d="M44 20C48 24 47.5 30 43 34.5L23.5 50.5C20.5 53 16.5 52.5 14.5 50C12.5 47.5 12.8 43.5 15.5 40.5L32.5 21.5C36.5 17 41 17 44 20Z" />
          <path d="M43 21C46 15.5 50.5 12 55 11" />
          <path d="M43 21C43.5 15.5 45.5 10.5 48.5 8" />
          <path d="M43 21C48.5 19 53.5 18 57 18.5" />
          <path d="M31 28L35 32" strokeOpacity="0.65" />
          <path d="M24 35L27.5 38.5" strokeOpacity="0.65" />
          <path d="M18.5 42L21 44.5" strokeOpacity="0.65" />
        </svg>
      );

    case "fish":
      return (
        <svg {...common}>
          <path d="M12 32C18 22 28.5 18.5 39 22C45 24 49 28 52 32C49 36 45 40 39 42C28.5 45.5 18 42 12 32Z" />
          <path d="M51.5 32L59 24.5V39.5L51.5 32Z" />
          <path d="M24 23C22.5 28 22.5 36 24 41" />
          <path d="M31 20.5L35 15L39 21.5" />
          <path d="M32 42.5L35.5 47L38 42" />
          <circle cx="19" cy="30" r="1.4" />
        </svg>
      );

    case "chicken":
      return (
        <svg {...common}>
          <path d="M16 37C12.5 31.5 14.5 22.5 22 18.5C29.5 14.5 41 16 47.5 22.5C52.5 27.5 52 35.5 46 39.5C39.5 43.8 31.5 43.5 25 45.5C20 47 17.5 41.5 16 37Z" />
          <path d="M23 26C29 23.5 36 24.5 41.5 28.5" strokeOpacity="0.6" />
          <path d="M21 33C26.5 31 33 32 38 35" strokeOpacity="0.55" />
        </svg>
      );

    case "broccoli":
      return (
        <svg {...common}>
          <path d="M26 37L24.5 53H39.5L38 37" />
          <path d="M32 37V47" strokeOpacity="0.6" />
          <path d="M18 35C13.5 34.5 11 30.5 12 26C13 22 16.5 20 20 21C20.5 16.5 24 13 29 13C31.5 13 33.8 14 35.5 15.8C37.5 13.5 41 12.5 44.5 14C48.5 15.8 50.5 20 49 24C52.5 25.5 53.5 30 51 33.2C48.8 36 44.5 36.5 41 35C38.5 37.5 34.5 38 31.5 36.5C28 38.2 22.5 37.8 18 35Z" />
          <path d="M26 35.5L29 29" strokeOpacity="0.6" />
          <path d="M37 35.5L35 29" strokeOpacity="0.6" />
        </svg>
      );

    case "mushroom":
      return (
        <svg {...common}>
          <path d="M14 34C14 21 22 13 32 13C42 13 50 21 50 34C50 36.5 47.5 38 44 38H20C16.5 38 14 36.5 14 34Z" />
          <path d="M26 38L24.5 50C24.3 51.8 25.8 53 28 53H36C38.2 53 39.7 51.8 39.5 50L38 38" />
          <path d="M23 34C27 32.5 37 32.5 41 34" strokeOpacity="0.6" />
          <path d="M24 21C26.5 18.5 29.5 17.5 33 17.5" strokeOpacity="0.55" />
        </svg>
      );

    case "celery":
      return (
        <svg {...common}>
          <path d="M27 53C26 42 26 31 24 21" />
          <path d="M32 53C32 42 32 30 32 19" />
          <path d="M37 53C38 42 38 31 40 21" />
          <path d="M26.5 53H37.5" />
          <path d="M24 21C20 19 18 15 20.5 12C23 9.5 27 12.5 26 17" />
          <path d="M32 19C29.5 14 30.5 9 33.5 9C36.5 9 37 14 34 18.5" />
          <path d="M40 21C44 19 46 15 43.5 12C41 9.5 37 12.5 38 17" />
        </svg>
      );

    case "potato":
      return (
        <svg {...common}>
          <path d="M16 36C14 27 21 19 31.5 18C42 17 50 23 50 32.5C50 42 41 48.5 29.5 47.5C20 46.8 17.5 42.5 16 36Z" />
          <circle cx="26" cy="29" r="1" />
          <circle cx="38" cy="26" r="1" />
          <circle cx="34" cy="39" r="1" />
          <path d="M22 38C23.5 39 25 39.5 27 39.5" strokeOpacity="0.55" />
        </svg>
      );

    case "lemon":
      return (
        <svg {...common}>
          <path d="M14 33C14 30.5 16.5 29 18.5 26.5C22.5 21 30 18.5 37.5 20.5C43 22 46.5 25.5 48.5 29C50.5 30.5 51.5 32.5 50 35C48.5 37.5 46 39 43.5 41.5C38.5 46 30.5 47.5 23.5 44.5C18.5 42.2 15.5 38 14 33Z" />
          <path d="M36 20C38 15 43 12.5 48 13.5C46.5 18 42 20.5 36 20Z" />
          <path d="M23 36C27 39.5 33 40.5 38.5 39" strokeOpacity="0.55" />
        </svg>
      );

    case "herbs":
      return (
        <svg {...common}>
          <path d="M32 52C32 39 32 26 32 14" />
          <path d="M32 22C26 21.5 22 17 22.5 12C27.5 12 31.5 16.5 32 22Z" />
          <path d="M32 28C38 27.5 43 23 42.5 18C37.5 18 32.5 22.5 32 28Z" />
          <path d="M32 36C25 35.5 20 31 20.5 26C25.5 26 31.5 30.5 32 36Z" />
          <path d="M32 42C38.5 41.5 43.5 37 43 32C38 32 32.5 36.5 32 42Z" />
        </svg>
      );
  }
};

export const DiscoveryFloatingIngredients: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {FLOATING_ITEMS.map((item) => (
        <div
          key={item.id}
          title={item.label}
          className={`absolute ${item.positionClass} ${item.sizeClass} ${item.animClass} ${
            item.hideOnMobile ? "hidden md:block" : ""
          }`}
          style={{
            animationDelay: item.delay,
            opacity: item.opacity,
          }}
        >
          <IngredientOutlineSvg kind={item.kind} />
        </div>
      ))}
    </div>
  );
};
