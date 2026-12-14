"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, ChevronDown, FlaskConical } from "lucide-react";
import { DIET_PLANS, LESSONS_SAMPLE } from "../../data/nouraData";
import { faNum } from "../../lib/format";
import { ForcedUiState } from "../../types/wireframe";
import { AnnotationPin } from "../components/AnnotationPin";

export const SciencePage: React.FC<{
  forcedState: ForcedUiState;
  showAnnotations: boolean;
}> = ({ forcedState, showAnnotations }) => {
  const [dietFocusFilter, setDietFocusFilter] = useState<string>("all");
  const [expandedDietId, setExpandedDietId] = useState<string>("who");
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [cardStep, setCardStep] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  useEffect(() => {
    if (forcedState === "diet-expanded") {
      setDietFocusFilter("all");
      setExpandedDietId("dash");
    }
  }, [forcedState]);

  const filteredDiets = DIET_PLANS.filter((d) => {
    if (dietFocusFilter === "all") return true;
    if (dietFocusFilter === "general") return d.focusFa.includes("سلامت عمومی");
    if (dietFocusFilter === "heart-brain")
      return d.focusFa.includes("قلب") || d.focusFa.includes("مغز");
    if (dietFocusFilter === "metabolic")
      return d.focusFa.includes("عضله") || d.focusFa.includes("قند");
    return d.focusFa.includes("گیاه‌محور");
  });

  const lesson = LESSONS_SAMPLE[activeLessonIdx];
  const isQuizStep = cardStep >= lesson.cards.length;

  const switchLesson = (idx: number) => {
    setActiveLessonIdx(idx);
    setCardStep(0);
    setSelectedQuizOption(null);
  };

  return (
    <div className="space-y-14 pb-8">
      {/* Research Publication Masthead */}
      <section
        className="border-b py-10 sm:py-14"
        style={{ borderColor: "var(--hairline)", background: "var(--surface-inset)" }}
      >
        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <AnnotationPin
            visible={showAnnotations}
            code="09"
            title="Clinical Research Journal Layout"
            reference="ZOE (UK) Science Hub + Peer-Reviewed Noura Sources"
            rationale="Uses a calm publication masthead, cited formula cards, a filterable 9-diet matrix with medical cautions, and a playable 2-minute lesson quiz."
            positionClass="top-0 left-4"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-brand/10 px-3 py-1 text-xs font-extrabold text-teal-brand">
                <FlaskConical className="h-3.5 w-3.5" />
                علم، منابع و الگوهای تغذیه
              </span>
              <h1 className="mt-3 text-3xl font-black leading-tight text-ink-1 sm:text-4xl">
                اعداد شفاف، بر پایه‌ی پژوهش‌های معتبر جهانی — نه رژیم‌های مد روز
              </h1>
              <p className="mt-3 text-sm leading-7 text-ink-2 sm:text-base">
                تمامی محاسبات کالری، پروتئین، فیبر، آب، قدم و ۹ الگوی غذایی نورا به منابع مرجع
                مستقیم استناد دارند. هیچ عددی جایگزین مشاوره‌ی پزشک یا متخصص تغذیه نیست.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="noura-solid-card rounded-[1.5rem] p-5 text-xs leading-6 text-ink-2">
                <div className="font-black text-teal-brand">منابع مرجع اصلی نورا</div>
                <p className="mt-1.5">
                  سازمان جهانی بهداشت (WHO) • راهنمای غذایی آمریکا (USDA FoodData Central) •
                  بشقاب غذای سالم دانشگاه هاروارد • انجمن قلب آمریکا (AHA) • مؤسسه‌ی NHLBI • بیانیه‌ی
                  ISSN • Lancet Public Health ۲۰۲۲.
                </p>
              </div>
            </div>
          </div>

          {/* 4 Formula Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "۰۱",
                title: "سوخت‌وساز پایه (BMR)",
                value: "Mifflin–St Jeor",
                desc: "محاسبه‌ی انرژی پایه بر اساس قد، وزن، سن و جنسیت (۱۹۹۰) ضربدر ضریب تحرک.",
              },
              {
                num: "۰۲",
                title: "سقف‌های ایمنی پزشکی",
                value: "۱٬۲۰۰ / ۱٬۵۰۰ کالری",
                desc: "کاهش وزن حداکثر ۱٪ در هفته، کسر کالری حداکثر ۲۵٪ و جلوگیری از کاهش زیر BMI ۱۸٫۵.",
              },
              {
                num: "۰۳",
                title: "درشت‌مغذی‌ها و فیبر",
                value: "۱٫۸ گ/کیلو پروتئین",
                desc: "پروتئین مطابق ISSN، چربی ۲۷٪، و فیبر ۱۴ گرم در هر ۱٬۰۰۰ کالری (۱۸ تا ۳۸ گرم).",
              },
              {
                num: "۰۴",
                title: "قدم روزانه و آب",
                value: "Lancet ۲۰۲۲ + ۳۵ ml/kg",
                desc: "هدف قدم متناسب با سن (نه عدد ثابت ۱۰٬۰۰۰) و آب ۳۵ میلی‌لیتر به ازای هر کیلوگرم وزن.",
              },
            ].map((f) => (
              <div key={f.num} className="noura-solid-card rounded-[1.5rem] p-5">
                <div className="flex items-center justify-between text-xs font-bold text-ink-4">
                  <span>{f.title}</span>
                  <span className="font-black text-amber-brand">{f.num}</span>
                </div>
                <div className="mt-2 text-lg font-black text-teal-brand">{f.value}</div>
                <p className="mt-2 text-xs leading-6 text-ink-3">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9 Evidence-Based Dietary Plans with Focus Filters */}
      <section className="mx-auto max-w-[1320px] space-y-5 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-extrabold text-amber-brand">بخش کشف در اپلیکیشن</span>
            <h2 className="mt-1 text-2xl font-black text-ink-1 sm:text-3xl">
              ۹ الگوی غذایی علمی و غیرتجاری
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: `همه (${faNum(9)})` },
              { id: "general", label: "سلامت عمومی" },
              { id: "heart-brain", label: "قلب و مغز" },
              { id: "metabolic", label: "عضله و قند خون" },
              { id: "plant", label: "گیاه‌محور" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDietFocusFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                  dietFocusFilter === tab.id
                    ? "bg-teal-brand text-white"
                    : "bg-ink-1/[0.05] text-ink-2 hover:bg-ink-1/[0.09]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredDiets.map((diet) => {
            const isOpen = expandedDietId === diet.id;
            return (
              <div
                key={diet.id}
                className="noura-solid-card overflow-hidden rounded-[1.5rem] transition"
                style={{
                  borderColor: isOpen ? "var(--hairline-strong)" : "var(--hairline)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedDietId(isOpen ? "" : diet.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 p-4 text-right sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: diet.accentColor }}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-ink-1 sm:text-base">
                          {diet.nameFa}
                        </span>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold text-teal-brand"
                          style={{ background: "var(--surface-teal)" }}
                        >
                          {diet.focusFa}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-ink-3">{diet.tagline}</p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    className="space-y-4 border-t px-4 pb-5 pt-4 text-xs sm:px-5"
                    style={{ borderColor: "var(--hairline)", background: "var(--surface-page)" }}
                  >
                    <div className="rounded-xl p-3" style={{ background: "var(--surface-inset)" }}>
                      <div className="font-extrabold text-teal-brand">مناسب برای:</div>
                      <p className="mt-1 leading-6 text-ink-2">{diet.bestForFa}</p>
                      <div className="mt-2 font-extrabold text-ink-1">نسبت درشت‌مغذی‌ها:</div>
                      <p className="mt-0.5 text-ink-3">{diet.macrosFa}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <div className="font-black text-wellness-sage">توصیه‌های روزانه</div>
                        <ul className="mt-1.5 space-y-1.5 leading-6 text-ink-2">
                          {diet.daily.map((d, idx) => (
                            <li key={idx}>• {d}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="font-black text-macro-protein">محدودیت‌ها</div>
                        <ul className="mt-1.5 space-y-1.5 leading-6 text-ink-2">
                          {diet.limit.map((l, idx) => (
                            <li key={idx}>• {l}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {diet.cautionFa && (
                      <div className="flex items-start gap-2 rounded-xl bg-amber-brand/15 p-3 text-ink-1">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-brand" />
                        <span className="leading-6">{diet.cautionFa}</span>
                      </div>
                    )}

                    <div className="text-[11px] font-semibold text-ink-4">
                      منبع: {diet.sourceFa}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Playable 2-Minute Micro-Lesson Story Deck */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="noura-card rounded-[2rem] p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-brand">
                <BookOpen className="h-4 w-4" />
                پیش‌نمایش تعاملی «یادگیری» (۸ درس کوتاه)
              </span>
              <h2 className="mt-2 text-2xl font-black text-ink-1">
                هر درس ۲ دقیقه؛ با یک پرسش و بازخورد فوری
              </h2>
              <p className="mt-2 text-xs leading-6 text-ink-3">
                همین الان یکی از درس‌های واقعی اپلیکیشن نورا را ورق بزنید و به پرسش پایانی پاسخ دهید.
              </p>

              <div className="mt-5 space-y-2">
                {LESSONS_SAMPLE.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchLesson(idx)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-right transition ${
                      activeLessonIdx === idx
                        ? "border-teal-brand bg-teal-brand/10"
                        : "border-transparent bg-ink-1/[0.04] hover:bg-ink-1/[0.07]"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-black text-ink-1">{item.title}</div>
                      <div className="text-[11px] text-ink-3">{item.sub}</div>
                    </div>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.accent }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="noura-solid-card flex flex-col justify-between rounded-[1.75rem] p-5 sm:p-6 lg:col-span-7">
              <div>
                <div className="flex gap-1.5">
                  {Array.from({ length: lesson.cards.length + 1 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-1.5 flex-1 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          idx <= cardStep ? lesson.accent : "rgba(13, 66, 77, 0.12)",
                      }}
                    />
                  ))}
                </div>

                {!isQuizStep ? (
                  <div className="mt-6">
                    {lesson.cards[cardStep].big && (
                      <div
                        className="text-4xl font-black sm:text-5xl"
                        style={{ color: lesson.accent }}
                      >
                        {lesson.cards[cardStep].big}
                      </div>
                    )}
                    <h3 className="mt-3 text-xl font-black text-ink-1">
                      {lesson.cards[cardStep].title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-8 text-ink-2">
                      {lesson.cards[cardStep].body}
                    </p>
                  </div>
                ) : (
                  <div className="mt-6">
                    <span className="rounded-full bg-amber-brand/15 px-3 py-1 text-xs font-extrabold text-ink-1">
                      پرسش پایانی درس
                    </span>
                    <h3 className="mt-3 text-lg font-black text-ink-1">{lesson.quiz.question}</h3>
                    <div className="mt-4 space-y-2">
                      {lesson.quiz.options.map((opt, idx) => {
                        const chosen = selectedQuizOption === idx;
                        const isRight = idx === lesson.quiz.answer;
                        let stateClass = "bg-ink-1/[0.04] border-transparent hover:bg-ink-1/[0.08]";
                        if (selectedQuizOption !== null) {
                          if (isRight)
                            stateClass = "border-wellness-sage bg-wellness-sage/15 text-ink-1";
                          else if (chosen)
                            stateClass = "border-macro-protein bg-macro-protein/10 text-ink-1";
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedQuizOption(idx)}
                            className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-right text-sm font-bold transition ${stateClass}`}
                          >
                            <span>{opt}</span>
                            {selectedQuizOption !== null && isRight && (
                              <CheckCircle2 className="h-4 w-4 text-wellness-sage" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {selectedQuizOption !== null && (
                      <div
                        className="mt-4 rounded-2xl p-3.5 text-xs font-semibold leading-6 text-ink-1"
                        style={{ background: "var(--surface-teal)" }}
                      >
                        {lesson.quiz.why}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div
                className="mt-6 flex items-center justify-between border-t pt-4"
                style={{ borderColor: "var(--hairline)" }}
              >
                <span className="text-[11px] text-ink-4">منبع: {lesson.source}</span>
                <div className="flex gap-2">
                  {cardStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setCardStep((s) => s - 1)}
                      className="noura-btn-ghost rounded-full px-4 py-2 text-xs font-bold"
                    >
                      قبلی
                    </button>
                  )}
                  {!isQuizStep ? (
                    <button
                      type="button"
                      onClick={() => setCardStep((s) => s + 1)}
                      className="noura-btn-primary rounded-full px-5 py-2 text-xs font-extrabold"
                    >
                      کارت بعدی
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => switchLesson((activeLessonIdx + 1) % LESSONS_SAMPLE.length)}
                      className="noura-btn-teal rounded-full px-5 py-2 text-xs font-extrabold"
                    >
                      درس بعدی
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
