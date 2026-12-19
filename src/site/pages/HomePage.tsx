"use client";

import React from "react";
import { ForcedUiState, PageId } from "../../types/wireframe";
import { AppPreviewCarousel } from "../components/marketing/AppPreviewCarousel";
import { BlogPreviewSection } from "../components/marketing/BlogPreviewSection";
import { DownloadCtaSection } from "../components/marketing/DownloadCtaSection";
import { FaqSection } from "../components/marketing/FaqSection";
import { FeaturesShowcaseSection } from "../components/marketing/FeaturesShowcaseSection";
import { HowItWorksSection } from "../components/marketing/HowItWorksSection";
import { IntroNoraSection } from "../components/marketing/IntroNoraSection";
import { MarketingHero } from "../components/marketing/MarketingHero";
import { ScientificArticlesSection } from "../components/marketing/ScientificArticlesSection";
import { WhyNoraSection } from "../components/marketing/WhyNoraSection";

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
  forcedState: ForcedUiState;
  onClearForcedState: () => void;
  showAnnotations: boolean;
}

/**
 * YAZIO-inspired marketing homepage for Nora.
 * Presents Nora's real mobile capabilities with authentic Android screenshots,
 * clear explanations, and calls to action — ZERO web trackers.
 */
export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenDownload,
}) => {
  return (
    <div className="bg-[#FFF4E9]">
      <MarketingHero onNavigate={onNavigate} />
      <IntroNoraSection onNavigate={onNavigate} />
      <FeaturesShowcaseSection
        onNavigate={onNavigate}
        onOpenDownload={onOpenDownload}
      />
      <HowItWorksSection onNavigate={onNavigate} />
      <AppPreviewCarousel />
      <WhyNoraSection />
      <FaqSection />
      <BlogPreviewSection />
      <ScientificArticlesSection />
      <DownloadCtaSection
        onNavigate={onNavigate}
        onOpenDownload={onOpenDownload}
      />
    </div>
  );
};
