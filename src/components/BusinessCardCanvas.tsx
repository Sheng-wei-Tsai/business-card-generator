"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Globe, Mail, MapPin, Phone, Terminal, Cpu, ShieldCheck } from "lucide-react";
import { BusinessCardData, getThemeMeta } from "@/lib/card-types";
import { buildVCard } from "@/lib/vcard";
import { getInitials } from "@/lib/share-codec";

interface BusinessCardCanvasProps {
  card: BusinessCardData;
  side: "front" | "back";
  shareUrl: string;
  cardRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

function cleanDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function BusinessCardCanvas({
  card,
  side,
  shareUrl,
  cardRef,
  className = "",
}: BusinessCardCanvasProps) {
  const theme = getThemeMeta(card.theme);
  const accent = card.accentOverride || theme.swatch[1];
  const [qrSvg, setQrSvg] = useState<string>("");

  const qrPayload = card.qrMode === "vcard" ? buildVCard(card, false) : shareUrl;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload || "https://gradland.au", {
      width: 280,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: theme.qrDark,
        light: "#00000000",
      },
    })
      .then((url) => {
        if (active) setQrSvg(url);
      })
      .catch(() => {
        if (active) setQrSvg("");
      });
    return () => {
      active = false;
    };
  }, [qrPayload, theme.qrDark]);

  const initials = getInitials(card.fullName);

  const renderAvatar = (ringClass: string, bgStyle?: React.CSSProperties) => {
    if (card.avatarDataUrl) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={card.avatarDataUrl}
          alt={card.fullName}
          className={`h-12 w-12 shrink-0 object-cover ${ringClass}`}
        />
      );
    }
    return (
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center text-sm font-bold tracking-wider ${ringClass}`}
        style={bgStyle}
      >
        {initials}
      </div>
    );
  };

  const renderBackFace = () => {
    const isLight = !theme.isDark;
    const bgByTheme: Record<string, React.CSSProperties> = {
      "executive-obsidian": {
        background: "linear-gradient(135deg, #090d14 0%, #111827 100%)",
        color: "#f8fafc",
        border: `1px solid ${accent}55`,
      },
      "royal-ivory": {
        background: "#f8f5ee",
        color: "#14453d",
        border: "1.5px solid #14453d",
      },
      "fintech-slate": {
        background: "linear-gradient(145deg, #0f172a 0%, #1e293b 55%, #0f172a 100%)",
        color: "#f1f5f9",
        border: "1px solid #475569",
      },
      "swiss-grid": {
        background: "#fafaf9",
        color: "#111827",
        border: "1px solid #d6d3d1",
      },
      "cyberpunk-hud": {
        background:
          "radial-gradient(circle at 85% 20%, rgba(255,42,133,0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(0,240,255,0.18), transparent 45%), #070914",
        color: "#e2f8ff",
        border: `1px solid ${accent}`,
      },
      "terminal-cli": {
        background: "#0d1117",
        color: "#c9d1d9",
        border: "1px solid #30363d",
      },
      "linear-dark": {
        background: "linear-gradient(180deg, #151722 0%, #0b0c10 100%)",
        color: "#f1f5f9",
        border: "1px solid rgba(255,255,255,0.12)",
      },
      "aurora-glass": {
        background:
          "radial-gradient(circle at 20% 20%, rgba(45,212,191,0.35), transparent 55%), radial-gradient(circle at 80% 80%, rgba(167,139,250,0.35), transparent 55%), #0b1120",
        color: "#f8fafc",
        border: "1px solid rgba(255,255,255,0.22)",
      },
      "architect-blueprint": {
        backgroundColor: "#0c3b75",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
        color: "#ffffff",
        border: "1.5px solid rgba(255,255,255,0.65)",
      },
      "japanese-wabi": {
        background: "#f5f0e6",
        color: "#292524",
        border: "1px solid #d6cfc2",
      },
      "editorial-serif": {
        background: "#ffffff",
        color: "#0f172a",
        border: "1px solid #cbd5e1",
      },
      "monochrome-ink": {
        background: "#000000",
        color: "#ffffff",
        border: "1px solid #27272a",
      },
      "botanical-sage": {
        background: "linear-gradient(135deg, #eef2ec 0%, #e4ebe2 100%)",
        color: "#1f3a32",
        border: "1px solid #b7c9bc",
      },
      "neo-brutalist": {
        background: "#fef9c3",
        color: "#000000",
        border: "3px solid #000000",
        boxShadow: "6px 6px 0px #000000",
      },
      "bauhaus-geo": {
        background: "#f8f6f0",
        color: "#111827",
        border: "2px solid #111827",
      },
      "retro-mac": {
        background: "#ffffff",
        color: "#111827",
        border: "2px solid #111827",
        boxShadow: "4px 4px 0px #111827",
      },
    };

    return (
      <div
        ref={cardRef}
        className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-2xl p-6 select-none ${className}`}
        style={bgByTheme[card.theme]}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] opacity-70">
              {card.qrMode === "vcard" ? "Direct Contact QR (vCard)" : "Interactive Card · Tap or Scan"}
            </div>
            <div className="mt-1 text-base font-bold tracking-tight">{card.fullName}</div>
            <div className="text-xs opacity-75">{card.role}</div>
          </div>
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold"
            style={{
              backgroundColor: isLight ? `${accent}18` : `${accent}26`,
              color: accent,
              border: `1px solid ${accent}66`,
            }}
          >
            {initials}
          </div>
        </div>

        <div className="flex items-center justify-between gap-5">
          <div className="min-w-0 flex-1 space-y-1.5 text-[11px]">
            {card.website && (
              <div className="truncate font-medium opacity-90">{cleanDisplayUrl(card.website)}</div>
            )}
            {card.github && <div className="truncate opacity-80">{cleanDisplayUrl(card.github)}</div>}
            {card.linkedin && (
              <div className="truncate opacity-80">{cleanDisplayUrl(card.linkedin)}</div>
            )}
            {card.email && <div className="truncate opacity-80">{card.email}</div>}
            <div className="pt-1 text-[10px] opacity-60">
              iOS Camera &amp; Android Lens ready · Instant save to Contacts
            </div>
          </div>

          <div
            className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl p-2"
            style={{
              backgroundColor: isLight ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${accent}55`,
            }}
          >
            {qrSvg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrSvg} alt="Business Card QR Code" className="h-full w-full object-contain" />
            ) : (
              <div className="text-[10px] opacity-60">Generating QR...</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (side === "back") {
    return renderBackFace();
  }

  // FRONT FACE — 16 genuinely distinct architectural themes
  const contactItems = [
    card.email && { icon: Mail, text: card.email },
    card.phone && { icon: Phone, text: card.phone },
    card.website && { icon: Globe, text: cleanDisplayUrl(card.website) },
    card.github && { icon: MapPin, text: cleanDisplayUrl(card.github) },
  ].filter(Boolean) as { icon: typeof Mail; text: string }[];

  switch (card.theme) {
    case "executive-obsidian":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-2xl p-6 text-slate-50 shadow-2xl ${className}`}
          style={{
            background: "linear-gradient(135deg, #090d14 0%, #111827 55%, #0a0f1a 100%)",
            border: `1px solid ${accent}55`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />
          <div
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-15 blur-3xl"
            style={{ backgroundColor: accent }}
          />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div
                className="text-[10px] font-semibold uppercase tracking-[0.26em]"
                style={{ color: accent }}
              >
                {card.company || "Independent"}
              </div>
              <h2 className="mt-1.5 truncate text-xl font-semibold tracking-tight text-white">
                {card.fullName}
              </h2>
              <p className="mt-0.5 truncate text-xs text-slate-300">{card.role}</p>
            </div>
            {renderAvatar("rounded-full border", {
              borderColor: `${accent}88`,
              backgroundColor: `${accent}1a`,
              color: accent,
            })}
          </div>

          <div className="my-2 h-px w-full bg-gradient-to-r from-white/15 via-white/5 to-transparent" />

          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1 text-[10.5px] text-slate-300 sm:text-[11px]">
              {contactItems.slice(0, 3).map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 truncate">
                  <Icon className="h-3 w-3 shrink-0" style={{ color: accent }} />
                  <span className="truncate">{text}</span>
                </div>
              ))}
            </div>
            <div className="min-w-0 max-w-[46%] text-right">
              {card.location && (
                <div className="truncate text-[10px] font-medium text-slate-400">{card.location}</div>
              )}
              {card.tagline && (
                <div className="mt-1 truncate text-[9.5px] tracking-wide text-slate-400">
                  {card.tagline}
                </div>
              )}
            </div>
          </div>
        </div>
      );

    case "cyberpunk-hud":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-xl p-5 font-mono text-cyan-50 shadow-2xl ${className}`}
          style={{
            background:
              "radial-gradient(circle at 90% 15%, rgba(255,42,133,0.22), transparent 40%), radial-gradient(circle at 10% 90%, rgba(0,240,255,0.2), transparent 45%), #070914",
            border: `1px solid ${accent}99`,
          }}
        >
          {/* Subtle scanlines */}
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(0,240,255,0.3) 0px, rgba(0,240,255,0.3) 1px, transparent 1px, transparent 4px)",
            }}
          />
          {/* HUD corner brackets */}
          <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2" style={{ borderColor: accent }} />
          <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-[#ff2a85]" />
          <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[#ff2a85]" />
          <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2" style={{ borderColor: accent }} />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[9.5px] uppercase tracking-[0.22em]" style={{ color: accent }}>
                <Cpu className="h-3 w-3" />
                <span>SYS.ID // {card.company || "NETRUNNER"}</span>
              </div>
              <h2 className="mt-1.5 truncate text-xl font-bold tracking-tight text-white">
                {card.fullName}
              </h2>
              <p className="mt-0.5 truncate text-[11px] text-[#ff5ca8]">{card.role}</p>
            </div>
            {renderAvatar("rounded-md border", {
              borderColor: accent,
              backgroundColor: "rgba(0,240,255,0.12)",
              color: accent,
            })}
          </div>

          <div className="relative z-10 space-y-1 border-t border-cyan-400/25 pt-2.5 text-[10.5px] text-cyan-100/90">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              {card.email && <span className="truncate">&gt; {card.email}</span>}
              {card.website && <span className="truncate text-[#ff5ca8]">{cleanDisplayUrl(card.website)}</span>}
            </div>
            <div className="flex items-center justify-between gap-2 text-[9.5px] text-cyan-300/75">
              <span className="truncate">{card.github ? cleanDisplayUrl(card.github) : card.location}</span>
              <span className="shrink-0 rounded border border-cyan-400/40 px-1.5 py-0.5 text-[8.5px] uppercase">
                ONLINE
              </span>
            </div>
          </div>
        </div>
      );

    case "swiss-grid":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full overflow-hidden rounded-xl bg-[#fafaf9] text-neutral-900 shadow-xl ${className}`}
          style={{ border: "1px solid #d6d3d1" }}
        >
          <div className="w-3 shrink-0" style={{ backgroundColor: accent }} />
          <div className="flex flex-1 flex-col justify-between p-6">
            <div className="grid grid-cols-12 items-start gap-3">
              <div className="col-span-9 min-w-0">
                <h2 className="truncate text-2xl font-black leading-none tracking-tight text-neutral-950">
                  {card.fullName}
                </h2>
                <p className="mt-2 truncate text-xs font-semibold uppercase tracking-[0.14em] text-neutral-600">
                  {card.role}
                </p>
              </div>
              <div className="col-span-3 flex justify-end">
                <span className="text-xs font-black tracking-widest" style={{ color: accent }}>
                  {initials}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-12 items-end gap-2 border-t-2 border-neutral-900 pt-3 text-[10.5px]">
              <div className="col-span-7 min-w-0 space-y-0.5 font-medium">
                {card.email && <div className="truncate">{card.email}</div>}
                {card.website && <div className="truncate">{cleanDisplayUrl(card.website)}</div>}
                {card.phone && <div className="truncate">{card.phone}</div>}
              </div>
              <div className="col-span-5 text-right text-[10px] text-neutral-600">
                <div className="truncate font-bold text-neutral-900">{card.company}</div>
                <div className="truncate">{card.location}</div>
              </div>
            </div>
          </div>
        </div>
      );

    case "terminal-cli":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col overflow-hidden rounded-xl border border-[#30363d] bg-[#0d1117] font-mono text-[#c9d1d9] shadow-2xl ${className}`}
        >
          <div className="flex items-center justify-between border-b border-[#21262d] bg-[#161b22] px-4 py-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-[#8b949e]">
              <Terminal className="h-3 w-3" />
              <span>whoami.json</span>
            </div>
            <div className="w-8" />
          </div>
          <div className="flex flex-1 flex-col justify-center px-5 py-3 text-[11px] leading-relaxed">
            <div className="text-[#8b949e]">
              <span style={{ color: accent }}>$</span> cat card.json
            </div>
            <div className="mt-1 space-y-0.5 pl-2">
              <div className="truncate">
                <span className="text-[#79c0ff]">&quot;name&quot;</span>:{" "}
                <span className="text-[#a5d6ff]">&quot;{card.fullName}&quot;</span>,
              </div>
              <div className="truncate">
                <span className="text-[#79c0ff]">&quot;role&quot;</span>:{" "}
                <span className="text-[#a5d6ff]">&quot;{card.role}&quot;</span>,
              </div>
              {card.website && (
                <div className="truncate">
                  <span className="text-[#79c0ff]">&quot;web&quot;</span>:{" "}
                  <span style={{ color: accent }}>&quot;{cleanDisplayUrl(card.website)}&quot;</span>,
                </div>
              )}
              {card.email && (
                <div className="truncate">
                  <span className="text-[#79c0ff]">&quot;email&quot;</span>:{" "}
                  <span className="text-[#a5d6ff]">&quot;{card.email}&quot;</span>,
                </div>
              )}
              <div className="truncate">
                <span className="text-[#79c0ff]">&quot;base&quot;</span>:{" "}
                <span className="text-[#a5d6ff]">&quot;{card.location || "Remote"}&quot;</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "royal-ivory":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-xl bg-[#f8f5ee] p-6 text-[#14453d] shadow-xl ${className}`}
          style={{ border: `1.5px solid ${accent}` }}
        >
          <div
            className="pointer-events-none absolute inset-2 rounded-lg border opacity-30"
            style={{ borderColor: accent }}
          />
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="font-serif text-[10px] uppercase tracking-[0.3em] opacity-75">
                {card.company || "Private Practice"}
              </div>
              <h2 className="mt-2 font-serif text-2xl font-bold tracking-tight text-slate-900">
                {card.fullName}
              </h2>
              <p className="mt-0.5 text-xs font-medium" style={{ color: accent }}>
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-full border-2 font-serif", {
              borderColor: accent,
              color: accent,
              backgroundColor: "#ffffff",
            })}
          </div>
          <div className="relative z-10 flex items-end justify-between border-t border-[#14453d]/20 pt-3 text-[10.5px] text-slate-700">
            <div className="space-y-0.5">
              {card.email && <div>{card.email}</div>}
              {card.phone && <div>{card.phone}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[10px] font-medium" style={{ color: accent }}>
              {card.location}
            </div>
          </div>
        </div>
      );

    case "fintech-slate":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-2xl p-6 text-slate-100 shadow-2xl ${className}`}
          style={{
            background: "linear-gradient(135deg, #111827 0%, #1e293b 45%, #0f172a 100%)",
            border: "1px solid rgba(148,163,184,0.35)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* Metallic EMV-inspired badge */}
              <div className="h-7 w-9 rounded-md border border-slate-400/50 bg-gradient-to-br from-slate-300/30 via-slate-100/10 to-slate-500/30" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-300">
                {card.company || "FINTECH"}
              </span>
            </div>
            <ShieldCheck className="h-4 w-4" style={{ color: accent }} />
          </div>
          <div>
            <h2 className="truncate text-xl font-semibold tracking-tight text-white">
              {card.fullName}
            </h2>
            <p className="mt-0.5 truncate text-xs" style={{ color: accent }}>
              {card.role}
            </p>
          </div>
          <div className="flex items-end justify-between gap-2 text-[10.5px] text-slate-300">
            <div className="min-w-0 space-y-0.5">
              {card.email && <div className="truncate">{card.email}</div>}
              {card.website && <div className="truncate">{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="shrink-0 text-right font-mono text-[10px] text-slate-400">
              {card.phone || card.location}
            </div>
          </div>
        </div>
      );

    case "aurora-glass":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-2xl p-6 text-white shadow-2xl ${className}`}
          style={{
            background:
              "radial-gradient(circle at 12% 18%, rgba(45,212,191,0.5), transparent 50%), radial-gradient(circle at 88% 82%, rgba(167,139,250,0.5), transparent 55%), linear-gradient(135deg, #0b1120 0%, #172554 100%)",
            border: "1px solid rgba(255,255,255,0.28)",
          }}
        >
          <div className="flex items-start justify-between gap-3 rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-200">
                {card.company}
              </div>
              <h2 className="mt-1 truncate text-lg font-bold">{card.fullName}</h2>
              <p className="truncate text-[11px] text-slate-200">{card.role}</p>
            </div>
            {renderAvatar("rounded-xl border border-white/30 bg-white/15 text-white")}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-100">
            <span className="truncate">{card.email}</span>
            <span className="truncate font-medium text-teal-200">
              {card.website ? cleanDisplayUrl(card.website) : card.location}
            </span>
          </div>
        </div>
      );

    case "architect-blueprint":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-lg p-5 font-mono text-white shadow-xl ${className}`}
          style={{
            backgroundColor: "#0c3b75",
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            border: "1.5px solid rgba(255,255,255,0.8)",
          }}
        >
          <div className="flex items-center justify-between border-b border-white/40 pb-2 text-[9px] uppercase tracking-[0.22em] text-sky-200">
            <span>DWG NO. 01 // {card.company || "SPEC"}</span>
            <span>SCALE 1:1 · 85×55MM</span>
          </div>
          <div className="my-auto py-2">
            <h2 className="truncate text-xl font-bold tracking-wide">{card.fullName}</h2>
            <p className="mt-0.5 truncate text-[11px] text-sky-200">{card.role}</p>
            {card.tagline && (
              <p className="mt-1.5 truncate text-[9.5px] text-white/75">{card.tagline}</p>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-white/40 pt-2 text-[10px] text-sky-100">
            <span className="truncate">{card.email}</span>
            <span className="shrink-0">{cleanDisplayUrl(card.website || card.github)}</span>
          </div>
        </div>
      );

    case "japanese-wabi":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-xl border border-[#d6cfc2] bg-[#f5f0e6] p-7 text-stone-800 shadow-lg ${className}`}
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-xl font-medium tracking-wide text-stone-900">
                {card.fullName}
              </h2>
              <p className="mt-1 text-[11px] tracking-wider text-stone-500">{card.role}</p>
            </div>
            {/* Vermilion Hanko seal */}
            <div
              className="flex h-10 w-10 items-center justify-center rounded-sm border-2 font-serif text-xs font-bold tracking-widest"
              style={{ borderColor: accent, color: accent }}
            >
              {initials}
            </div>
          </div>
          <div className="flex items-end justify-between text-[10.5px] text-stone-600">
            <div className="space-y-0.5">
              {card.email && <div>{card.email}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[10px] text-stone-500">{card.location}</div>
          </div>
        </div>
      );

    case "editorial-serif":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-lg border border-slate-300 bg-white p-6 text-slate-900 shadow-lg ${className}`}
        >
          <div className="flex items-center justify-between border-b border-slate-900 pb-2 text-[9.5px] uppercase tracking-[0.26em] text-slate-500">
            <span>{card.company || "Portfolio"}</span>
            <span>{card.location}</span>
          </div>
          <div className="my-auto text-center">
            <h2 className="truncate font-serif text-2xl font-bold tracking-tight text-slate-950">
              {card.fullName}
            </h2>
            <p className="mt-1 truncate text-xs italic text-slate-600">{card.role}</p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-[10px] text-slate-600">
            <span className="truncate">{card.email}</span>
            <span className="truncate font-medium text-slate-900">
              {cleanDisplayUrl(card.website || card.github)}
            </span>
          </div>
        </div>
      );

    case "monochrome-ink":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-xl border border-zinc-800 bg-black p-6 text-white shadow-2xl ${className}`}
        >
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <h2 className="truncate text-2xl font-bold tracking-tighter text-white">
                {card.fullName}
              </h2>
              <p className="mt-1 truncate text-xs text-zinc-400">{card.role}</p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-black text-black">
              {initials}
            </div>
          </div>
          <div className="flex items-end justify-between border-t border-zinc-800 pt-3 text-[10.5px] text-zinc-300">
            <div className="min-w-0 space-y-0.5">
              {card.email && <div className="truncate">{card.email}</div>}
              {card.website && <div className="truncate">{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="shrink-0 text-right text-[10px] uppercase tracking-widest text-zinc-500">
              {card.company}
            </div>
          </div>
        </div>
      );

    case "botanical-sage":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#b7c9bc] bg-gradient-to-br from-[#eef2ec] to-[#e1eae0] p-6 text-[#1f3a32] shadow-lg ${className}`}
        >
          <div
            className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full opacity-20"
            style={{ backgroundColor: accent }}
          />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>
                {card.company}
              </div>
              <h2 className="mt-1 truncate text-xl font-bold text-[#142922]">{card.fullName}</h2>
              <p className="truncate text-xs text-[#38584d]">{card.role}</p>
            </div>
            {renderAvatar("rounded-2xl border border-[#2f5d50]/30 bg-white/80 text-[#2f5d50]")}
          </div>
          <div className="relative z-10 flex items-end justify-between text-[10.5px] text-[#2a473d]">
            <div className="space-y-0.5">
              {card.email && <div>{card.email}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[10px] font-medium opacity-80">{card.location}</div>
          </div>
        </div>
      );

    case "neo-brutalist":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-lg border-[3px] border-black bg-[#fef9c3] p-5 text-black ${className}`}
          style={{ boxShadow: "6px 6px 0px #000000" }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-block border-2 border-black bg-[#facc15] px-2 py-0.5 text-[9.5px] font-black uppercase tracking-wider">
                {card.company || "BUILDER"}
              </span>
              <h2 className="mt-2 truncate text-2xl font-black leading-none tracking-tight">
                {card.fullName}
              </h2>
              <p className="mt-1 truncate text-xs font-bold">{card.role}</p>
            </div>
            {renderAvatar("rounded-none border-2 border-black bg-white text-black")}
          </div>
          <div className="flex items-center justify-between border-t-2 border-black pt-2.5 text-[10.5px] font-bold">
            <span className="truncate">{card.email}</span>
            <span className="shrink-0 bg-black px-2 py-0.5 text-white">
              {cleanDisplayUrl(card.website || card.github)}
            </span>
          </div>
        </div>
      );

    case "bauhaus-geo":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-lg border-2 border-neutral-900 bg-[#f8f6f0] p-6 text-neutral-900 shadow-lg ${className}`}
        >
          {/* Geometric Bauhaus composition */}
          <div className="pointer-events-none absolute right-0 top-0 h-20 w-20 bg-[#1d4ed8]" />
          <div className="pointer-events-none absolute right-14 top-12 h-14 w-14 rounded-full bg-[#dc2626]" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-5 w-36 bg-[#eab308]" />

          <div className="relative z-10 max-w-[72%]">
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-600">
              {card.company}
            </div>
            <h2 className="mt-1.5 truncate text-xl font-black tracking-tight">{card.fullName}</h2>
            <p className="mt-0.5 truncate text-xs font-semibold text-neutral-700">{card.role}</p>
          </div>
          <div className="relative z-10 max-w-[68%] space-y-0.5 text-[10.5px] font-medium">
            {card.email && <div className="truncate">{card.email}</div>}
            {card.website && <div className="truncate">{cleanDisplayUrl(card.website)}</div>}
            {card.location && <div className="truncate text-[9.5px] text-neutral-500">{card.location}</div>}
          </div>
        </div>
      );

    case "retro-mac":
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col overflow-hidden rounded-md border-2 border-neutral-900 bg-white font-mono text-neutral-900 ${className}`}
          style={{ boxShadow: "4px 4px 0px #111827" }}
        >
          <div
            className="flex items-center justify-between border-b-2 border-neutral-900 px-3 py-1.5"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, #111827 0px, #111827 1px, #ffffff 1px, #ffffff 3px)",
            }}
          >
            <span className="h-3 w-3 border-2 border-neutral-900 bg-white" />
            <span className="bg-white px-2 text-[10px] font-bold uppercase tracking-wider">
              {card.company || "Card.app"}
            </span>
            <span className="h-3 w-3 border-2 border-neutral-900 bg-white" />
          </div>
          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              <h2 className="truncate text-lg font-bold">{card.fullName}</h2>
              <p className="truncate text-[11px] text-neutral-600">{card.role}</p>
            </div>
            <div className="space-y-0.5 border-t border-dashed border-neutral-400 pt-2 text-[10px]">
              {card.email && <div className="truncate">MAIL: {card.email}</div>}
              {card.website && <div className="truncate">HTTP: {cleanDisplayUrl(card.website)}</div>}
              {card.location && <div className="truncate">LOC : {card.location}</div>}
            </div>
          </div>
        </div>
      );

    case "linear-dark":
    default:
      return (
        <div
          ref={cardRef}
          className={`relative flex aspect-[1.75/1] w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-6 text-slate-100 shadow-2xl ${className}`}
          style={{
            background: "linear-gradient(180deg, #171923 0%, #0b0c10 100%)",
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-10 top-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />
          <div
            className="pointer-events-none absolute -top-12 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full opacity-20 blur-2xl"
            style={{ backgroundColor: accent }}
          />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[9.5px] font-medium text-indigo-200">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
                <span>{card.company || "Engineering"}</span>
              </div>
              <h2 className="mt-2 truncate text-xl font-semibold tracking-tight text-white">
                {card.fullName}
              </h2>
              <p className="truncate text-xs text-slate-400">{card.role}</p>
            </div>
            {renderAvatar("rounded-xl border border-white/15 bg-white/5 text-indigo-200")}
          </div>
          <div className="relative z-10 flex items-end justify-between text-[10.5px] text-slate-300">
            <div className="min-w-0 space-y-0.5">
              {card.email && <div className="truncate">{card.email}</div>}
              {card.website && <div className="truncate text-indigo-300">{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="shrink-0 text-right text-[10px] text-slate-500">{card.location}</div>
          </div>
        </div>
      );
  }
}
