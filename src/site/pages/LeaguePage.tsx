"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Crown,
  Flame,
  Heart,
  Info,
  Percent,
  Plus,
  Scale,
  Shield,
  Sparkles,
  Ticket,
  Trophy,
  User,
} from "lucide-react";
import { AnimatedContent } from "../../components/reactbits/AnimatedContent";
import { BlurText } from "../../components/reactbits/BlurText";
import { CountUp } from "../../components/reactbits/CountUp";
import { GlareHover } from "../../components/reactbits/GlareHover";
import { faNum } from "../../lib/format";
import { PageId } from "../../types/wireframe";
import {
  DAILY_MAX_POINTS,
  DAILY_POINT_RULES,
  LEAGUE_LEVELS,
  LEAGUE_STORE_ITEMS,
  LeagueSnapshot,
  LeagueStoreItem,
  STREAK_MILESTONES,
  buildLeaguePreviewBoard,
  computeLocalLeagueSnapshot,
  readLeagueLedger,
  writeLeagueLedger,
} from "../components/league/pointsStore";
import { JALALI_MONTHS, faPlainDigits, gregorianToJalali } from "../components/cycle/cycleCalculation";
import { getLocalDayKey } from "../components/water/waterState";

type LeagueTabId = "league" | "rewards" | "guide";

interface LeaguePageProps {
  onNavigate: (page: PageId) => void;
  onOpenDownload: () => void;
}

function formatDayKeyFa(dayKey: string): string {
  const parts = dayKey.split("-").map(Number);
  if (parts.length !== 3) return dayKey;
  const j = gregorianToJalali(new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1, 12, 0, 0));
  return `${faPlainDigits(j.day)} ${JALALI_MONTHS[j.month - 1]}`;
}

function rankBadgeColor(rank: number): string {
  if (rank === 1) return "#D97706";
  if (rank === 2) return "#64748B";
  if (rank === 3) return "#B45309";
  return "#0D424D";
}

/**
 * Dedicated League & Points Experience («امتیازها و لیگ هفتگی نورا»)
 * Faithfully grounded in `NouraFlutterApp/lib/screens/points/points_page.dart` and
 * `NouraFlutterApp/lib/data/points.dart`.
 */
export const LeaguePage: React.FC<LeaguePageProps> = ({
  onNavigate,
  onOpenDownload,
}) => {
  const [snapshot, setSnapshot] = useState<LeagueSnapshot>(() =>
    computeLocalLeagueSnapshot()
  );
  const [activeTab, setActiveTab] = useState<LeagueTabId>("league");
  const [showPreviewBoard, setShowPreviewBoard] = useState(true);
  const [confirmItem, setConfirmItem] = useState<LeagueStoreItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const refreshSnapshot = () => {
    setSnapshot(computeLocalLeagueSnapshot(new Date()));
  };

  useEffect(() => {
    refreshSnapshot();
    const events = [
      "noura:points-updated",
      "noura:water-updated",
      "noura:activity-updated",
      "storage",
    ];
    for (const ev of events) {
      window.addEventListener(ev, refreshSnapshot);
    }
    const timer = window.setInterval(refreshSnapshot, 60000);
    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, refreshSnapshot);
      }
      window.clearInterval(timer);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 4200);
  };

  const handleToggleShowName = () => {
    const cur = readLeagueLedger();
    writeLeagueLedger({
      ...cur,
      showNameInLeague: !cur.showNameInLeague,
    });
    refreshSnapshot();
  };

  const handleQuickLogWeightToday = () => {
    const cur = readLeagueLedger();
    const todayKey = getLocalDayKey();
    if (cur.weightLoggedDays.includes(todayKey)) {
      showToast("امتیاز ثبت وزن امروز قبلاً محاسبه شده است.");
      return;
    }
    writeLeagueLedger({
      ...cur,
      weightLoggedDays: [todayKey, ...cur.weightLoggedDays].slice(0, 60),
    });
    refreshSnapshot();
    showToast("ثبت وزن امروز انجام شد و ۱۰ امتیاز به موجودی محلی اضافه گردید.");
  };

  const handleRedeemConfirm = (item: LeagueStoreItem) => {
    const cur = readLeagueLedger();
    writeLeagueLedger({
      ...cur,
      redeemed: [
        {
          id: `rew-${item.id}-${Date.now()}`,
          itemId: item.id,
          title: item.title,
          cost: item.cost,
          at: Date.now(),
          previewNote: "درخواست محلی (فعالسازی نهایی در اپلیکیشن)",
        },
        ...cur.redeemed,
      ],
    });
    setConfirmItem(null);
    refreshSnapshot();
    showToast(`«${item.title}» به فهرست جایزه‌های شما اضافه شد.`);
  };

  const previewBoard = useMemo(
    () =>
      buildLeaguePreviewBoard(
        snapshot.weekEarned,
        snapshot.streakDays,
        snapshot.ledger.showNameInLeague
      ),
    [snapshot.ledger.showNameInLeague, snapshot.streakDays, snapshot.weekEarned]
  );

  const todayHasWeight = snapshot.earnedRuleIdsToday.includes("weight");

  return (
    <div data-league-page="true" className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* ── Top Back Navigation & Page Title ──────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-extrabold text-ink-2 transition hover:border-[#FE8B03] hover:text-ink-1"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به صفحه‌ی اصلی</span>
          </button>

          <h1 className="pt-2 font-persian text-3xl font-black text-ink-1 sm:text-4xl">
            <BlurText text="امتیازها و لیگ هفتگی" />
          </h1>
          <p className="text-xs leading-6 text-ink-3 sm:text-sm">
            هرچه منظم‌تر ثبت کنید، امتیاز بیشتری کسب می‌کنید — حداکثر{" "}
            {faNum(DAILY_MAX_POINTS)} امتیاز در روز و بدون جریمه‌ی منفی.
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickLogWeightToday}
          className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-black transition ${
            todayHasWeight
              ? "border-emerald-600/30 bg-emerald-50 text-emerald-800"
              : "border-[#FE8B03]/40 bg-[#FE8B03]/10 text-[#1D1A18] hover:bg-[#FE8B03] hover:text-white"
          }`}
        >
          {todayHasWeight ? (
            <Check className="h-4 w-4 text-emerald-600" />
          ) : (
            <Scale className="h-4 w-4 text-[#FE8B03]" />
          )}
          <span>
            {todayHasWeight
              ? "وزن امروز ثبت شد (+۱۰ امتیاز)"
              : "ثبت سریع وزن امروز (+۱۰ امتیاز)"}
          </span>
        </button>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-2xl border border-[#FE8B03]/35 bg-[#FE8B03]/10 px-4 py-3 text-xs font-black text-[#1D1A18]"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#FE8B03]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ── Wallet & Level Card (Matching Android Points Page) ─────────────── */}
      <AnimatedContent distance={20} duration={500} className="mt-6">
        <GlareHover glareColor="rgba(254, 139, 3, 0.14)" className="rounded-[2rem]">
          <div
            data-league-wallet="true"
            className="rounded-[2rem] border p-6 sm:p-8"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-ink-3">
                  امتیازهای قابل خرج (محاسبه‌شده از ثبت‌های واقعی شما در مرورگر)
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C51E3A]/10 text-[#C51E3A]">
                    <Heart className="h-6 w-6 fill-[#C51E3A]" />
                  </span>
                  <span
                    data-league-balance
                    className="font-persian text-4xl font-black tabular-nums text-ink-1 sm:text-5xl"
                  >
                    <CountUp end={snapshot.spendableBalance} />
                  </span>
                  <span className="text-sm font-extrabold text-ink-3">امتیاز</span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#0D424D] px-4 py-1.5 text-xs font-black text-white">
                  <Award className="h-3.5 w-3.5 text-[#FE8B03]" />
                  <span>
                    سطح {faNum(snapshot.level.n)} — {snapshot.level.name}
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold tabular-nums text-ink-3">
                  {snapshot.nextLevel
                    ? `${faNum(snapshot.lifetimeEarned)} / ${faNum(
                        snapshot.nextLevel.from
                      )} تا سطح ${faNum(snapshot.nextLevel.n)} (${
                        snapshot.nextLevel.name
                      })`
                    : "بالاترین سطح نورا کسب شده است"}
                </div>
              </div>
            </div>

            {/* Progress bar to next level */}
            <div className="mt-4">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFF4E9]">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#FE8B03] to-[#FF8F00] transition-all duration-700"
                  style={{ width: `${Math.max(4, snapshot.levelProgressPct)}%` }}
                />
              </div>
              {snapshot.nextLevel && (
                <div className="mt-1.5 text-[11px] font-bold text-ink-3">
                  {faNum(snapshot.pointsToNextLevel)} امتیاز دیگر تا سطح{" "}
                  {faNum(snapshot.nextLevel.n)}، {snapshot.nextLevel.name}
                </div>
              )}
            </div>

            {/* 3 Stat Pills: امروز / این هفته / همه‌ی امتیازها */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#FFF4E9] p-3.5 text-center">
                <div className="font-persian text-xl font-black tabular-nums text-ink-1 sm:text-2xl">
                  {faNum(snapshot.todayEarned)}
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-ink-3">امروز</div>
              </div>
              <div className="rounded-2xl bg-[#FFF4E9] p-3.5 text-center">
                <div className="font-persian text-xl font-black tabular-nums text-[#0D424D] sm:text-2xl">
                  {faNum(snapshot.weekEarned)}
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-ink-3">این هفته</div>
              </div>
              <div className="rounded-2xl bg-[#FFF4E9] p-3.5 text-center">
                <div className="font-persian text-xl font-black tabular-nums text-[#FE8B03] sm:text-2xl">
                  {faNum(snapshot.lifetimeEarned)}
                </div>
                <div className="mt-0.5 text-[11px] font-bold text-ink-3">
                  همه‌ی امتیازها
                </div>
              </div>
            </div>
          </div>
        </GlareHover>
      </AnimatedContent>

      {/* ── 3-Tab Pill Navigation: لیگ هفته | جایزه‌ها | راهنما ───────────── */}
      <div className="mt-7 flex justify-center">
        <div
          role="tablist"
          aria-label="بخش‌های لیگ و امتیازها"
          className="inline-flex w-full max-w-lg rounded-full border p-1.5"
          style={{
            background: "var(--surface-card-solid)",
            borderColor: "var(--hairline-strong)",
          }}
        >
          {(
            [
              ["league", "لیگ هفته"],
              ["rewards", "جایزه‌ها"],
              ["guide", "راهنما"],
            ] as [LeagueTabId, string][]
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                data-league-tab={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 rounded-full py-2.5 text-xs font-black transition sm:text-sm ${
                  active
                    ? "bg-[#0D424D] text-white shadow-sm"
                    : "text-ink-2 hover:text-ink-1"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── TAB 1: WEEKLY LEAGUE ───────────────────────────────────────────── */}
      {activeTab === "league" && (
        <div data-league-panel="league" className="mt-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-persian text-xl font-black text-ink-1">
              لیگ این هفته
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tabular-nums text-ink-3">
              <Clock className="h-3.5 w-3.5 text-[#FE8B03]" />
              <span>{snapshot.countdownText}</span>
            </span>
          </div>

          {/* 4-Column Prizes Summary Card */}
          <div
            className="rounded-[1.75rem] border p-5 sm:p-6"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="flex flex-col items-center text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D97706] text-white">
                  <Crown className="h-5 w-5" />
                </span>
                <span className="mt-2 text-xs font-black text-ink-1">
                  ۷ روز پرو و نشان طلا
                </span>
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#64748B] text-sm font-black text-white">
                  ۲
                </span>
                <span className="mt-2 text-xs font-black text-ink-1">
                  ۳ روز پرو و نشان نقره
                </span>
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B45309] text-sm font-black text-white">
                  ۳
                </span>
                <span className="mt-2 text-xs font-black text-ink-1">
                  ۲ روز پرو و نشان برنز
                </span>
              </div>
              <div className="flex flex-col items-center text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FE8B03]/15 text-[#D97706]">
                  <Percent className="h-5 w-5" />
                </span>
                <span className="mt-2 text-xs font-black text-ink-1">
                  نفر ۴ تا ۱۰: کد تخفیف ۳۵٪
                </span>
              </div>
            </div>
            <p className="mt-4 border-t pt-3 text-xs leading-6 text-ink-3" style={{ borderColor: "var(--hairline)" }}>
              لیگ از شنبه آغاز و جمعه ساعت ۲۴ بسته می‌شود و امتیاز هفته از صفر
              شروع می‌گردد. برای دریافت جایزه، دست‌کم ۱۰۰ امتیاز در هفته لازم است.
            </p>
          </div>

          {/* Truthful Account / Sync Status Card + Interactive 20-Person Board Preview */}
          <div
            className="rounded-[1.75rem] border p-5 text-center sm:p-6"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <Trophy className="mx-auto h-9 w-9 text-[#0D424D]" />
            <h3 className="mt-2.5 font-persian text-base font-black text-ink-1">
              لیگ هم‌زمان به حساب کاربری در اپلیکیشن نیاز دارد
            </h3>
            <p className="mx-auto mt-1.5 max-w-xl text-xs leading-6 text-ink-3">
              امتیازهای ثبت‌شده‌ی شما در این مرورگر به‌صورت واقعی ذخیره می‌شود؛ اما
              برای رقابت زنده در گروه ۲۰ نفره‌ی واقعی، ورود با حساب کاربری در اپ
              اندروید نورا انجام می‌شود.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowPreviewBoard((v) => !v)}
                className="rounded-full border border-[#0D424D]/25 bg-[#0D424D]/5 px-4 py-2 text-xs font-black text-[#0D424D] transition hover:bg-[#0D424D] hover:text-white"
              >
                {showPreviewBoard
                  ? "پنهان کردن پیش‌نمایش رده‌بندی ۲۰ نفره"
                  : "مشاهده‌ی پیش‌نمایش رده‌بندی ۲۰ نفره"}
              </button>
              <button
                type="button"
                onClick={onOpenDownload}
                className="rounded-full bg-[#FE8B03] px-4 py-2 text-xs font-black text-white transition hover:bg-[#E07A00]"
              >
                دریافت اپلیکیشن نورا
              </button>
            </div>
          </div>

          {/* 20-Person Weekly Leaderboard Structure Preview */}
          {showPreviewBoard && (
            <div
              data-league-preview-board="true"
              className="rounded-[1.75rem] border p-4 sm:p-6"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-black text-[#0D424D]">
                  ساختار گروه ۲۰ نفره‌ی لیگ هفتگی (پیش‌نمایش نمونه + امتیاز هفته‌ی شما)
                </span>
                <span className="rounded-full bg-[#FFF4E9] px-2.5 py-1 text-[11px] font-bold text-ink-3">
                  حالت نمایشی — غیرمتصل به سرور
                </span>
              </div>

              <div className="space-y-1">
                {previewBoard.map((m) => (
                  <React.Fragment key={m.rank}>
                    {(m.rank === 4 || m.rank === 11) && (
                      <div className="flex items-center gap-2 py-2">
                        <div className="h-px flex-1 bg-[#FE8B03]/30" />
                        <span className="text-[11px] font-black text-[#D97706]">
                          {m.rank === 4
                            ? "جایزه‌ی فعلی: پرو رایگان"
                            : "جایزه‌ی فعلی: کد تخفیف ۳۵٪"}
                        </span>
                        <div className="h-px flex-1 bg-[#FE8B03]/30" />
                      </div>
                    )}
                    <div
                      className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-xs ${
                        m.me
                          ? "border border-[#FE8B03]/35 bg-[#FE8B03]/12"
                          : "hover:bg-[#FFF4E9]/60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {m.rank <= 3 ? (
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black text-white"
                            style={{ background: rankBadgeColor(m.rank) }}
                          >
                            {faNum(m.rank)}
                          </span>
                        ) : (
                          <span className="w-6 text-center text-[11px] font-bold tabular-nums text-ink-4">
                            {faNum(m.rank)}
                          </span>
                        )}

                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${
                            m.me
                              ? "bg-[#FE8B03] text-white"
                              : "bg-[#FFF4E9] text-ink-2"
                          }`}
                        >
                          {m.name === "کاربر نورا" ? (
                            <User className="h-3.5 w-3.5" />
                          ) : (
                            m.name.slice(0, 1)
                          )}
                        </span>

                        <div>
                          <span className="font-black text-ink-1">{m.name}</span>
                          {m.me && (
                            <span className="mr-1.5 text-[10.5px] font-bold text-[#D97706]">
                              (ردیف شما)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 tabular-nums">
                        {m.streak >= 2 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FE8B03]">
                            <Flame className="h-3 w-3" />
                            <span>{faNum(m.streak)}</span>
                          </span>
                        )}
                        <span className="font-black text-ink-1">
                          {faNum(m.points)}
                        </span>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Privacy Switch Card matching Android Screen */}
          <div
            className="flex items-center justify-between gap-4 rounded-[1.5rem] border px-5 py-4"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div>
              <div className="text-sm font-black text-ink-1">
                نمایش نام من در لیگ
              </div>
              <div className="mt-0.5 text-xs text-ink-3">
                {snapshot.ledger.showNameInLeague
                  ? "فقط نام کوچک شما نمایش داده می‌شود"
                  : "دیگران شما را «کاربر نورا» می‌بینند"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={snapshot.ledger.showNameInLeague}
              aria-label="نمایش نام من در لیگ"
              data-league-name-switch="true"
              onClick={handleToggleShowName}
              className={`relative h-7 w-12 shrink-0 rounded-full p-1 transition-colors ${
                snapshot.ledger.showNameInLeague
                  ? "bg-[#FE8B03]"
                  : "bg-ink-1/20"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  snapshot.ledger.showNameInLeague
                    ? "-translate-x-5"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* ── TAB 2: REWARDS STORE ───────────────────────────────────────────── */}
      {activeTab === "rewards" && (
        <div data-league-panel="rewards" className="mt-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-persian text-xl font-black text-ink-1">
              دریافت با امتیاز
            </h2>
            <span className="text-xs font-bold text-ink-3">
              موجودی فعلی: {faNum(snapshot.spendableBalance)} امتیاز
            </span>
          </div>

          <div className="space-y-3">
            {LEAGUE_STORE_ITEMS.map((it) => {
              const short = it.cost - snapshot.spendableBalance;
              const enabled = short <= 0;
              const Icon =
                it.kind === "shield"
                  ? Shield
                  : it.kind === "percent"
                  ? Percent
                  : Ticket;

              return (
                <div
                  key={it.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border p-4 sm:p-5"
                  style={{
                    background: "var(--surface-card-solid)",
                    borderColor: "var(--hairline-strong)",
                  }}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FE8B03]/12 text-[#D97706]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-black text-ink-1">
                        {it.title}
                      </div>
                      <p className="mt-0.5 text-xs leading-6 text-ink-3">
                        {it.sub}
                      </p>
                      {short > 0 && (
                        <div className="mt-1 text-[11px] font-bold text-[#D97706]">
                          {faNum(short)} امتیاز دیگر لازم است
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!enabled}
                    onClick={() => setConfirmItem(it)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black transition ${
                      enabled
                        ? "bg-[#0D424D] text-white hover:bg-[#FE8B03]"
                        : "cursor-not-allowed bg-[#FFF4E9] text-ink-4 opacity-60"
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{faNum(it.cost)}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-[#0D424D]/15 bg-[#0D424D]/5 p-4 text-xs leading-6 text-ink-2">
            <Info className="mt-1 h-4 w-4 shrink-0 text-[#0D424D]" />
            <span>
              پرو و کدهای تخفیف پس از ورود به حساب کاربری در اپلیکیشن اندروید نورا
              فعال می‌شوند.
            </span>
          </div>

          {snapshot.ledger.redeemed.length > 0 && (
            <div className="space-y-3 pt-3">
              <h3 className="font-persian text-base font-black text-ink-1">
                جایزه‌های من
              </h3>
              <div
                className="divide-y rounded-[1.5rem] border px-5 py-2"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                {snapshot.ledger.redeemed.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between py-3 text-xs"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div>
                      <div className="font-black text-ink-1">{r.title}</div>
                      <div className="text-[11px] text-ink-3">{r.previewNote}</div>
                    </div>
                    <span className="font-black tabular-nums text-[#D97706]">
                      −{faNum(r.cost)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: GUIDE & RULES ───────────────────────────────────────────── */}
      {activeTab === "guide" && (
        <div data-league-panel="guide" className="mt-7 space-y-6">
          {/* Today Progress Breakdown */}
          <div
            className="rounded-[1.75rem] border p-5 sm:p-6"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-persian text-lg font-black text-ink-1">
                امروز ({faNum(snapshot.todayEarned)} از {faNum(DAILY_MAX_POINTS)}{" "}
                امتیاز)
              </h2>
              <span className="rounded-full bg-[#FE8B03]/12 px-3 py-1 text-xs font-black text-[#D97706]">
                {faNum(Math.round((snapshot.todayEarned / DAILY_MAX_POINTS) * 100))}
                ٪ سقف روزانه
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#FFF4E9]">
              <div
                className="h-full rounded-full bg-[#0D424D] transition-all duration-500"
                style={{
                  width: `${Math.round(
                    (snapshot.todayEarned / DAILY_MAX_POINTS) * 100
                  )}%`,
                }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {DAILY_POINT_RULES.map((rule) => {
                const earned = snapshot.earnedRuleIdsToday.includes(rule.id);
                return (
                  <span
                    key={rule.id}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
                      earned
                        ? "border-emerald-600/30 bg-emerald-50 text-emerald-800"
                        : "border-ink-1/10 bg-[#FFF4E9]/60 text-ink-3"
                    }`}
                  >
                    {earned ? (
                      <Check className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Plus className="h-3 w-3 opacity-60" />
                    )}
                    <span>
                      {rule.label} ({faNum(rule.points)})
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Rules, Streaks & Levels Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Daily Rules */}
            <div
              className="rounded-[1.75rem] border p-5 sm:p-6"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <h3 className="font-persian text-lg font-black text-ink-1">
                هر روز چطور امتیاز بگیرم؟
              </h3>
              <div
                className="mt-3 divide-y"
                style={{ borderColor: "var(--hairline)" }}
              >
                {DAILY_POINT_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div>
                      <div className="font-black text-ink-1">{rule.label}</div>
                      <div className="text-[11px] text-ink-3">{rule.detail}</div>
                    </div>
                    <span className="font-black tabular-nums text-[#0D424D]">
                      +{faNum(rule.points)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Streak Milestones + 5 Levels */}
            <div className="space-y-6">
              <div
                className="rounded-[1.75rem] border p-5 sm:p-6"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <h3 className="font-persian text-lg font-black text-ink-1">
                  جایزه‌ی روزهای پیاپی
                </h3>
                <div
                  className="mt-3 divide-y"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  {STREAK_MILESTONES.map((m) => (
                    <div
                      key={m.days}
                      className="flex items-center justify-between py-2.5 text-xs"
                      style={{ borderColor: "var(--hairline)" }}
                    >
                      <span className="font-black text-ink-1">
                        {faNum(m.days)} روز پیاپی
                      </span>
                      <span className="font-black tabular-nums text-[#FE8B03]">
                        +{faNum(m.bonus)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-2.5 text-xs">
                    <span className="font-black text-ink-1">
                      هر ۳۰ روز بعدش
                    </span>
                    <span className="font-black tabular-nums text-[#FE8B03]">
                      +{faNum(350)}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="rounded-[1.75rem] border p-5 sm:p-6"
                style={{
                  background: "var(--surface-card-solid)",
                  borderColor: "var(--hairline-strong)",
                }}
              >
                <h3 className="font-persian text-lg font-black text-ink-1">
                  ۵ سطح پیشرفت نورا
                </h3>
                <div
                  className="mt-3 divide-y"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  {LEAGUE_LEVELS.map((lv, idx) => {
                    const isCur = lv.n === snapshot.level.n;
                    const nextFrom = LEAGUE_LEVELS[idx + 1]?.from;
                    return (
                      <div
                        key={lv.n}
                        className={`flex items-center justify-between py-2.5 text-xs ${
                          isCur ? "font-black text-[#D97706]" : "text-ink-2"
                        }`}
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        <span>
                          سطح {faNum(lv.n)} — {lv.name}{" "}
                          {isCur && "(جایگاه فعلی شما)"}
                        </span>
                        <span className="tabular-nums font-bold">
                          {nextFrom !== undefined
                            ? `${faNum(lv.from)} تا ${faNum(nextFrom - 1)}`
                            : `از ${faNum(lv.from)}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] leading-5 text-ink-3">
                  سطح شما بر اساس مجموع امتیازهای کسب‌شده بالا می‌رود و خرج کردن
                  امتیاز، سطح را کاهش نمی‌دهد.
                </p>
              </div>
            </div>
          </div>

          {/* Recent Local Events */}
          {snapshot.recentEvents.length > 0 && (
            <div
              className="rounded-[1.75rem] border p-5 sm:p-6"
              style={{
                background: "var(--surface-card-solid)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <h3 className="font-persian text-base font-black text-ink-1">
                آخرین امتیازهای ثبت‌شده در این دستگاه
              </h3>
              <div
                className="mt-3 divide-y"
                style={{ borderColor: "var(--hairline)" }}
              >
                {snapshot.recentEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between py-2 text-xs"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <div>
                      <span className="font-black text-ink-1">{ev.label}</span>
                      <span className="mr-2 text-[11px] text-ink-3">
                        ({formatDayKeyFa(ev.day)})
                      </span>
                    </div>
                    <span className="font-black tabular-nums text-emerald-700">
                      +{faNum(ev.points)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal for Reward Redemption */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setConfirmItem(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={confirmItem.title}
            className="relative z-10 w-full max-w-md rounded-[1.75rem] border p-6 text-center shadow-2xl"
            style={{
              background: "var(--surface-card-solid)",
              borderColor: "var(--hairline-strong)",
            }}
          >
            <h3 className="font-persian text-xl font-black text-ink-1">
              {confirmItem.title}
            </h3>
            <p className="mt-2 text-xs leading-6 text-ink-3 sm:text-sm">
              {faNum(confirmItem.cost)} امتیاز کسر می‌شود. {confirmItem.sub}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleRedeemConfirm(confirmItem)}
                className="w-full rounded-full bg-[#0D424D] py-3 text-xs font-black text-white transition hover:bg-[#FE8B03]"
              >
                بگیرش
              </button>
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="w-full rounded-full py-2 text-xs font-bold text-ink-3 hover:text-ink-1"
              >
                خیر، بعداً
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
