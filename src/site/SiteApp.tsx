"use client";

import React, { useEffect, useState } from "react";
import {
  BridgeMessage,
  FidelityMode,
  ForcedUiState,
  PageId,
  StudioBridgeState,
  ThemeMode,
} from "../types/wireframe";
import { DownloadModal } from "./components/DownloadModal";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { DownloadPage } from "./pages/DownloadPage";
import { FeaturesPage } from "./pages/FeaturesPage";
import { HomePage } from "./pages/HomePage";
import { LeaguePage } from "./pages/LeaguePage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { SciencePage } from "./pages/SciencePage";
import { TryNowOnboardingPage } from "./pages/TryNowOnboardingPage";

interface SiteAppProps {
  initialState?: Partial<StudioBridgeState>;
}

export const SiteApp: React.FC<SiteAppProps> = ({ initialState }) => {
  const [page, setPage] = useState<PageId>(initialState?.page ?? "home");
  const [theme, setTheme] = useState<ThemeMode>(initialState?.theme ?? "light");
  const [fidelity, setFidelity] = useState<FidelityMode>(
    initialState?.fidelity ?? "crafted"
  );
  const [showAnnotations, setShowAnnotations] = useState<boolean>(
    initialState?.showAnnotations ?? false
  );
  const [forcedState, setForcedState] = useState<ForcedUiState>(
    initialState?.forcedState ?? "default"
  );
  const [downloadModalOpen, setDownloadModalOpen] = useState<boolean>(
    initialState?.forcedState === "download-modal"
  );

  // Sync HTML attributes for RTL Persian experience
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("dir", "rtl");
    root.setAttribute("lang", "fa");
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-fidelity", fidelity);
  }, [theme, fidelity]);

  // Listen to StudioShell messages via postMessage
  useEffect(() => {
    const onMessage = (event: MessageEvent<BridgeMessage>) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "STUDIO_SYNC") {
        const next = event.data.payload;
        setPage(next.page);
        setTheme(next.theme);
        setFidelity(next.fidelity);
        setShowAnnotations(next.showAnnotations);
        setForcedState(next.forcedState);
        setDownloadModalOpen(next.forcedState === "download-modal");
      } else if (event.data?.type === "STUDIO_JUMP_SECTION") {
        const targetId = event.data.payload.sectionId;
        setPage("home");
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
      }
    };
    window.addEventListener("message", onMessage);

    if (window.parent !== window) {
      window.parent.postMessage(
        { type: "SITE_READY" } satisfies BridgeMessage,
        window.location.origin
      );
    }

    return () => window.removeEventListener("message", onMessage);
  }, []);

  const notifyParent = (msg: BridgeMessage) => {
    if (window.parent !== window) {
      window.parent.postMessage(msg, window.location.origin);
    }
  };

  const handleNavigate = (nextPage: PageId) => {
    setPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    notifyParent({ type: "SITE_PAGE_CHANGED", payload: { page: nextPage } });
  };

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(next);
    notifyParent({ type: "SITE_THEME_CHANGED", payload: { theme: next } });
  };

  const handleClearForced = () => {
    if (forcedState !== "default") {
      setForcedState("default");
      notifyParent({ type: "SITE_FORCED_STATE_CLEARED" });
    }
  };

  return (
    <div dir="rtl" className="noura-site flex min-h-screen flex-col bg-[#FFF4E9]">
      <Header
        currentPage={page}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenDownload={() => setDownloadModalOpen(true)}
        forcedState={forcedState}
        onClearForcedState={handleClearForced}
        showAnnotations={showAnnotations}
      />

      <main className="flex-1">
        {page === "home" && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenDownload={() => setDownloadModalOpen(true)}
            forcedState={forcedState}
            onClearForcedState={handleClearForced}
            showAnnotations={showAnnotations}
          />
        )}
        {page === "try-now" && (
          <TryNowOnboardingPage
            onNavigate={handleNavigate}
            onOpenDownload={() => setDownloadModalOpen(true)}
          />
        )}
        {page === "features" && (
          <FeaturesPage
            onOpenDownload={() => setDownloadModalOpen(true)}
            showAnnotations={showAnnotations}
          />
        )}
        {page === "science" && (
          <SciencePage forcedState={forcedState} showAnnotations={showAnnotations} />
        )}
        {page === "league" && (
          <LeaguePage
            onNavigate={handleNavigate}
            onOpenDownload={() => setDownloadModalOpen(true)}
          />
        )}
        {page === "privacy" && <PrivacyPage showAnnotations={showAnnotations} />}
        {page === "download" && (
          <DownloadPage
            onOpenDownload={() => setDownloadModalOpen(true)}
            showAnnotations={showAnnotations}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenDownload={() => setDownloadModalOpen(true)}
      />

      <DownloadModal
        open={downloadModalOpen}
        onClose={() => {
          setDownloadModalOpen(false);
          handleClearForced();
        }}
      />
    </div>
  );
};
