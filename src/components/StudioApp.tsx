"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FlipHorizontal2,
  Palette,
  QrCode,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Upload,
  UserPlus,
  Wallet,
} from "lucide-react";
import {
  BusinessCardData,
  CARD_THEMES,
  CardThemeId,
  DEFAULT_CARD,
  getThemeMeta,
} from "@/lib/card-types";
import { encodeCardToParam } from "@/lib/share-codec";
import { downloadVCard, shareCardNatively } from "@/lib/share-actions";
import { BusinessCardCanvas } from "./BusinessCardCanvas";

interface StudioAppProps {
  initialCard: BusinessCardData;
}

const CATEGORIES = ["All", "Formal", "Tech", "Editorial", "Creative"] as const;

export function StudioApp({ initialCard }: StudioAppProps) {
  const [card, setCard] = useState<BusinessCardData>(initialCard);
  const [side, setSide] = useState<"front" | "back">("front");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [activeTab, setActiveTab] = useState<"styles" | "details">("styles");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [walletInfo, setWalletInfo] = useState<{
    provider: "apple" | "google";
    message: string;
    setupSteps: string[];
  } | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);

  const encodedParam = useMemo(() => encodeCardToParam(card), [card]);
  const mobileCardPath = `/card?c=${encodedParam}`;
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return `https://business-card-generator-lemon.vercel.app${mobileCardPath}`;
    }
    return `${window.location.origin}${mobileCardPath}`;
  }, [mobileCardPath]);

  const filteredThemes = useMemo(
    () =>
      category === "All"
        ? CARD_THEMES
        : CARD_THEMES.filter((t) => t.category === category),
    [category]
  );

  const currentTheme = getThemeMeta(card.theme);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3200);
  };

  const updateField = <K extends keyof BusinessCardData>(
    key: K,
    value: BusinessCardData[K]
  ) => {
    setCard((prev) => ({ ...prev, [key]: value }));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      flash("Please pick an image under 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("avatarDataUrl", reader.result);
        flash("Photo added to card & .vcf export.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      flash("Shareable mobile card link copied!");
    } catch {
      flash("Copy failed — use Open Phone Card.");
    }
  };

  const handleNativeShare = async () => {
    try {
      const mode = await shareCardNatively(card, shareUrl);
      if (mode === "file") flash("Shared .vcf contact via native Share / AirDrop!");
      else if (mode === "url") flash("Shared mobile card link via native Share!");
      else flash("Native Share unavailable on desktop — link copied instead.");
    } catch {
      // User dismissed share sheet
    }
  };

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 3, cacheBust: true });
      const link = document.createElement("a");
      link.download = `${card.fullName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${card.theme}-${side}.png`;
      link.href = dataUrl;
      link.click();
      flash(`Exported 3× high-res ${side} PNG!`);
    } catch {
      flash("PNG export failed — try again.");
    }
  };

  const handleCheckWallet = async (provider: "apple" | "google") => {
    try {
      const res = await fetch(`/api/wallet/${provider}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(card),
      });
      const json = (await res.json()) as {
        message?: string;
        setupSteps?: string[];
      };
      setWalletInfo({
        provider,
        message: json.message ?? "Wallet pass endpoint checked.",
        setupSteps: json.setupSteps ?? [],
      });
    } catch {
      flash("Could not reach wallet API.");
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#060913] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060913]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight text-white sm:text-base">
                Business Card Generator
              </h1>
              <p className="hidden truncate text-[11px] text-slate-400 sm:block">
                16 Designer Styles &middot; iOS AirDrop &amp; Android Quick Share &middot; Native vCard
              </p>
            </div>
          </div>

          <Link
            href={mobileCardPath}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Phone Card</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-5 sm:px-6 lg:grid-cols-12 lg:gap-7 lg:py-8">
        {/* LEFT COLUMN: Sticky Live Card Preview + Clean 2x2 Action Bar */}
        <section className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:col-span-6 lg:self-start">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/90 to-slate-950/95 p-4 shadow-2xl sm:p-6">
            {/* Compact single-line header */}
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200">
                  <Palette className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span className="truncate">{currentTheme.name}</span>
                </span>
                <span className="hidden shrink-0 text-[11px] text-slate-400 sm:inline">
                  {currentTheme.category}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5 text-cyan-300" />
                {side === "front" ? "QR Back" : "Card Front"}
              </button>
            </div>

            {/* Proportional Business Card Stage */}
            <div className="mx-auto w-full max-w-[540px]">
              <BusinessCardCanvas
                card={card}
                side={side}
                shareUrl={shareUrl}
                cardRef={cardRef}
              />
            </div>

            {statusMsg && (
              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{statusMsg}</span>
              </div>
            )}

            {/* Clean 2x2 Action Grid — spacious & never cramped on any screen (320px to 2560px) */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-cyan-400 px-2.5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 sm:gap-2 sm:px-3.5 sm:text-[13px]"
              >
                <Share2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">AirDrop / Share</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadVCard(card);
                  flash("Downloaded native .vcf contact card!");
                }}
                className="inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/10 px-2.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15 sm:gap-2 sm:px-3.5 sm:text-[13px]"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                <span className="truncate">
                  Save <span className="hidden sm:inline">Contact </span>(.vcf)
                </span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-2.5 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 sm:gap-2 sm:px-3.5 sm:text-[13px]"
              >
                <Copy className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Copy Link</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-2.5 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 sm:gap-2 sm:px-3.5 sm:text-[13px]"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Export PNG</span>
              </button>
            </div>
          </div>

          {/* Mobile Wallet & PWA Compatibility Card */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Wallet className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>iOS &amp; Android Mobile Wallet</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCheckWallet("apple")}
                  className="whitespace-nowrap rounded-lg border border-white/15 bg-black px-2.5 py-1 text-[11px] font-medium text-white transition hover:border-cyan-400/50"
                >
                  Apple Wallet (.pkpass)
                </button>
                <button
                  type="button"
                  onClick={() => handleCheckWallet("google")}
                  className="whitespace-nowrap rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/50"
                >
                  Google Wallet
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              <strong className="text-slate-200">Zero-cost native mode:</strong> Open{" "}
              <Link href={mobileCardPath} className="text-cyan-300 underline underline-offset-2">
                Phone Card
              </Link>{" "}
              on iPhone or Android &rarr; tap <em>Add to Home Screen</em> for a Wallet-like pass, or
              use <strong>AirDrop / Share</strong> to beam your <code>.vcf</code> card natively.
            </p>

            {walletInfo && (
              <div className="mt-3 rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-xs text-amber-100">
                <div className="font-semibold">
                  {walletInfo.provider === "apple" ? "Apple Wallet (.pkpass)" : "Google Wallet (JWT)"} —{" "}
                  {walletInfo.message}
                </div>
                {walletInfo.setupSteps.length > 0 && (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-amber-200/90">
                    {walletInfo.setupSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Clean Tabbed Studio Workbench (Styles vs Customize Details) */}
        <section className="min-w-0 lg:col-span-6">
          <div className="rounded-3xl border border-white/10 bg-slate-900/65 p-4 shadow-xl sm:p-6">
            {/* Segmented Mode Tabs */}
            <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/80 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("styles")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  activeTab === "styles"
                    ? "bg-cyan-400 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Palette className="h-4 w-4 shrink-0" />
                <span>Styles ({CARD_THEMES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  activeTab === "details"
                    ? "bg-cyan-400 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span>Customize Details</span>
              </button>
            </div>

            {activeTab === "styles" ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <p className="text-xs text-slate-400">
                    Pick any of the {CARD_THEMES.length} built-in card designs.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          category === cat
                            ? "bg-white text-slate-950"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spacious, overflow-proof theme grid: 2 cols on mobile & 1024px laptop, 3 cols on tablet & 1280px+ */}
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  {filteredThemes.map((t) => {
                    const selected = card.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          updateField("theme", t.id as CardThemeId);
                          updateField("accentOverride", undefined);
                        }}
                        className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border text-left transition ${
                          selected
                            ? "border-cyan-400 bg-cyan-500/12 ring-1 ring-cyan-400/60"
                            : "border-white/10 bg-slate-950/75 hover:border-white/25 hover:bg-slate-900"
                        }`}
                      >
                        {/* Visual Mini-Card Swatch Strip */}
                        <div
                          className="relative flex h-11 w-full items-center justify-between px-3"
                          style={{
                            backgroundColor: t.swatch[0],
                            borderBottom: `2px solid ${t.swatch[1]}`,
                          }}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-2.5 w-8 rounded-full opacity-90"
                              style={{ backgroundColor: t.swatch[2] }}
                            />
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: t.swatch[1] }}
                            />
                          </div>
                          {selected && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          )}
                        </div>

                        {/* Safe, never-overflowing text container */}
                        <div className="w-full min-w-0 p-3">
                          <div className="truncate text-xs font-semibold text-white">
                            {t.name}
                          </div>
                          <div className="mt-0.5 truncate text-[10.5px] text-slate-400">
                            {t.category} &middot; {t.isDark ? "Dark" : "Light"}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-400">
                    Edits update live with zero signup or database storage.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCard({ ...DEFAULT_CARD });
                      flash("Reset to default card.");
                    }}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <Field
                    label="Full Name"
                    value={card.fullName}
                    onChange={(v) => updateField("fullName", v)}
                  />
                  <Field
                    label="Role / Title"
                    value={card.role}
                    onChange={(v) => updateField("role", v)}
                  />
                  <Field
                    label="Company / Brand"
                    value={card.company}
                    onChange={(v) => updateField("company", v)}
                  />
                  <Field
                    label="Location"
                    value={card.location}
                    onChange={(v) => updateField("location", v)}
                  />
                  <Field
                    label="Email"
                    type="email"
                    value={card.email}
                    onChange={(v) => updateField("email", v)}
                  />
                  <Field
                    label="Phone (optional)"
                    value={card.phone}
                    onChange={(v) => updateField("phone", v)}
                  />
                  <Field
                    label="Website / Portfolio"
                    value={card.website}
                    onChange={(v) => updateField("website", v)}
                  />
                  <Field
                    label="GitHub"
                    value={card.github}
                    onChange={(v) => updateField("github", v)}
                  />
                  <Field
                    label="LinkedIn"
                    value={card.linkedin}
                    onChange={(v) => updateField("linkedin", v)}
                  />
                  <Field
                    label="Tagline / Tech Stack"
                    value={card.tagline}
                    onChange={(v) => updateField("tagline", v)}
                  />
                </div>

                {/* Photo, Accent Color & QR Mode Controls */}
                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-slate-950/60 px-3 py-2.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50">
                    <Upload className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span className="truncate">
                      {card.avatarDataUrl ? "Change Photo" : "Upload Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2">
                    <span className="text-xs text-slate-300">Accent</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Accent color override"
                        value={card.accentOverride || currentTheme.swatch[1]}
                        onChange={(e) => updateField("accentOverride", e.target.value)}
                        className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent"
                      />
                      {card.accentOverride && (
                        <button
                          type="button"
                          onClick={() => updateField("accentOverride", undefined)}
                          className="text-[11px] text-slate-400 hover:text-white"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2">
                    <span className="flex items-center gap-1.5 text-xs text-slate-300">
                      <QrCode className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                      QR
                    </span>
                    <select
                      aria-label="QR Code mode"
                      value={card.qrMode}
                      onChange={(e) =>
                        updateField("qrMode", e.target.value === "vcard" ? "vcard" : "card")
                      }
                      className="rounded-md bg-slate-900 px-2 py-1 text-xs text-white outline-none"
                    >
                      <option value="card">Card Link</option>
                      <option value="vcard">Direct vCard</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
}) {
  return (
    <label className="block min-w-0 space-y-1">
      <span className="block truncate text-xs font-medium text-slate-300">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30"
      />
    </label>
  );
}
