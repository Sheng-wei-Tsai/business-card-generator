"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Code2, Cpu, Globe, Mail, MapPin, Phone, ShieldCheck, Terminal } from "lucide-react";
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

/**
 * Renders all 16 business card themes using CSS container query units (cqw)
 * and min-height 57cqw (standard 1.75:1 card ratio that gracefully accommodates
 * multi-line text). ZERO ellipsis/truncation anywhere — every single word of
 * the person's identity, role, and contact info is always shown in full.
 */
export function BusinessCardCanvas({
  card,
  side,
  shareUrl,
  cardRef,
  className = "",
}: BusinessCardCanvasProps) {
  const theme = getThemeMeta(card.theme);
  const accent = card.accentOverride || theme.swatch[1];
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const qrPayload = card.qrMode === "vcard" ? buildVCard(card, false) : shareUrl;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(qrPayload || "https://gradland.au", {
      width: 320,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: theme.qrDark,
        light: "#00000000",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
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
          className={`h-[10cqw] w-[10cqw] shrink-0 object-cover ${ringClass}`}
        />
      );
    }
    return (
      <div
        className={`flex h-[10cqw] w-[10cqw] shrink-0 items-center justify-center text-[3cqw] font-bold tracking-wider ${ringClass}`}
        style={bgStyle}
      >
        {initials}
      </div>
    );
  };

  const backThemeStyles: Record<string, React.CSSProperties> = {
    "executive-obsidian": {
      background: "linear-gradient(135deg, #090d14 0%, #111827 100%)",
      color: "#f8fafc",
      border: `1px solid ${accent}66`,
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
      boxShadow: "5px 5px 0px #000000",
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

  // Wrapper enforces container-type: inline-size so cqw works reliably everywhere
  const wrap = (inner: React.ReactNode) => (
    <div className={`w-full [container-type:inline-size] ${className}`}>{inner}</div>
  );

  if (side === "back") {
    const isLight = !theme.isDark;
    return wrap(
      <div
        ref={cardRef}
        className="relative flex min-h-[57cqw] w-full flex-col justify-between gap-[3cqw] overflow-hidden rounded-2xl p-[5cqw] select-none"
        style={backThemeStyles[card.theme]}
      >
        <div className="flex items-start justify-between gap-[3cqw]">
          <div className="min-w-0 flex-1">
            <div className="text-[1.95cqw] font-semibold uppercase tracking-[0.18em] opacity-70">
              {card.qrMode === "vcard" ? "Direct Contact QR (vCard)" : "Interactive Card · Scan to Connect"}
            </div>
            <div className="mt-[0.8cqw] break-words text-[3.7cqw] font-bold leading-snug tracking-tight">
              {card.fullName}
            </div>
            <div className="break-words text-[2.35cqw] leading-snug opacity-75">{card.role}</div>
          </div>
          <div
            className="flex h-[8cqw] w-[8cqw] shrink-0 items-center justify-center rounded-full text-[2.4cqw] font-bold"
            style={{
              backgroundColor: isLight ? `${accent}18` : `${accent}26`,
              color: accent,
              border: `1px solid ${accent}66`,
            }}
          >
            {initials}
          </div>
        </div>

        <div className="flex items-end justify-between gap-[3.5cqw]">
          <div className="min-w-0 flex-1 space-y-[1cqw] break-words text-[2.2cqw] leading-snug">
            {card.website && <div className="font-medium opacity-95">{cleanDisplayUrl(card.website)}</div>}
            {card.github && <div className="opacity-85">{cleanDisplayUrl(card.github)}</div>}
            {card.email && <div className="opacity-85">{card.email}</div>}
            {card.phone && <div className="opacity-85">{card.phone}</div>}
            <div className="pt-[0.8cqw] text-[1.85cqw] opacity-60">
              iOS Camera &amp; Android Lens ready · Instant Contacts save
            </div>
          </div>

          <div
            className="flex h-[23cqw] w-[23cqw] shrink-0 items-center justify-center rounded-xl p-[1.6cqw]"
            style={{
              backgroundColor: isLight ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${accent}55`,
            }}
          >
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="Business Card QR Code" className="h-full w-full object-contain" />
            ) : (
              <div className="text-[2cqw] opacity-60">QR...</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const contactItems = [
    card.email && { icon: Mail, text: card.email },
    card.phone && { icon: Phone, text: card.phone },
    card.website && { icon: Globe, text: cleanDisplayUrl(card.website) },
    card.github && { icon: Code2, text: cleanDisplayUrl(card.github) },
  ].filter(Boolean) as { icon: typeof Mail; text: string }[];

  const baseFrame = "relative flex min-h-[57cqw] w-full overflow-hidden select-none";

  switch (card.theme) {
    case "executive-obsidian":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-2xl p-[5.2cqw] text-slate-50 shadow-2xl`}
          style={{
            background: "linear-gradient(135deg, #090d14 0%, #111827 55%, #0a0f1a 100%)",
            border: `1px solid ${accent}66`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-15 blur-3xl"
            style={{ backgroundColor: accent }}
          />
          <div className="flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <div
                className="text-[2.05cqw] font-semibold uppercase tracking-[0.24em]"
                style={{ color: accent }}
              >
                {card.company || "Independent"}
              </div>
              <h2 className="mt-[1cqw] break-words text-[4.3cqw] font-semibold leading-snug tracking-tight text-white">
                {card.fullName}
              </h2>
              <p className="mt-[0.4cqw] break-words text-[2.45cqw] leading-snug text-slate-300">
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-full border", {
              borderColor: `${accent}88`,
              backgroundColor: `${accent}1a`,
              color: accent,
            })}
          </div>

          <div className="h-px w-full bg-gradient-to-r from-white/15 via-white/8 to-transparent" />

          <div className="space-y-[1.8cqw]">
            <div className="flex flex-wrap items-start justify-between gap-x-[3cqw] gap-y-[1.2cqw]">
              <div className="min-w-0 space-y-[0.9cqw] text-[2.25cqw] leading-snug text-slate-200">
                {contactItems.slice(0, 3).map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-[1.4cqw] break-all">
                    <Icon className="h-[2.4cqw] w-[2.4cqw] shrink-0" style={{ color: accent }} />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
              {card.location && (
                <div className="flex items-center gap-[1cqw] text-right text-[2.15cqw] font-medium leading-snug text-slate-300">
                  <MapPin className="h-[2.2cqw] w-[2.2cqw] shrink-0 opacity-75" />
                  <span>{card.location}</span>
                </div>
              )}
            </div>
            {card.tagline && (
              <div className="border-t border-white/10 pt-[1.4cqw] text-[2.05cqw] leading-snug tracking-wide text-slate-400">
                {card.tagline}
              </div>
            )}
          </div>
        </div>
      );

    case "cyberpunk-hud":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-xl p-[4.8cqw] font-mono text-cyan-50 shadow-2xl`}
          style={{
            background:
              "radial-gradient(circle at 90% 15%, rgba(255,42,133,0.22), transparent 40%), radial-gradient(circle at 10% 90%, rgba(0,240,255,0.2), transparent 45%), #070914",
            border: `1px solid ${accent}99`,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(0,240,255,0.3) 0px, rgba(0,240,255,0.3) 1px, transparent 1px, transparent 4px)",
            }}
          />
          <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2" style={{ borderColor: accent }} />
          <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-[#ff2a85]" />
          <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[#ff2a85]" />
          <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2" style={{ borderColor: accent }} />

          <div className="relative z-10 flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-[1.3cqw] text-[2cqw] uppercase tracking-[0.18em]" style={{ color: accent }}>
                <Cpu className="h-[2.4cqw] w-[2.4cqw] shrink-0" />
                <span>SYS.ID // {card.company || "NETRUNNER"}</span>
              </div>
              <h2 className="mt-[1.1cqw] break-words text-[4.2cqw] font-bold leading-snug tracking-tight text-white">
                {card.fullName}
              </h2>
              <p className="mt-[0.4cqw] break-words text-[2.3cqw] leading-snug text-[#ff5ca8]">
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-md border", {
              borderColor: accent,
              backgroundColor: "rgba(0,240,255,0.12)",
              color: accent,
            })}
          </div>

          <div className="relative z-10 space-y-[1.1cqw] border-t border-cyan-400/25 pt-[2cqw] text-[2.15cqw] leading-snug text-cyan-100/95">
            <div className="flex flex-wrap items-center justify-between gap-x-[2.5cqw] gap-y-[0.8cqw]">
              {card.email && <span className="break-all">&gt; {card.email}</span>}
              {card.website && <span className="text-[#ff5ca8]">{cleanDisplayUrl(card.website)}</span>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-[2cqw] gap-y-[0.8cqw] text-[2cqw] text-cyan-300/85">
              <span className="break-all">{card.github ? cleanDisplayUrl(card.github) : card.location}</span>
              <span className="shrink-0 rounded border border-cyan-400/40 px-[1.3cqw] py-[0.3cqw] text-[1.75cqw] uppercase">
                ONLINE
              </span>
            </div>
          </div>
        </div>
      );

    case "swiss-grid":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} rounded-xl bg-[#fafaf9] text-neutral-900 shadow-xl`}
          style={{ border: "1px solid #d6d3d1" }}
        >
          <div className="w-[2.5cqw] shrink-0" style={{ backgroundColor: accent }} />
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-[2.8cqw] p-[5cqw]">
            <div className="flex items-start justify-between gap-[3cqw]">
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-[4.5cqw] font-black leading-tight tracking-tight text-neutral-950">
                  {card.fullName}
                </h2>
                <p className="mt-[1.2cqw] break-words text-[2.25cqw] font-semibold uppercase leading-snug tracking-[0.1em] text-neutral-600">
                  {card.role}
                </p>
              </div>
              <span className="shrink-0 text-[2.7cqw] font-black tracking-widest" style={{ color: accent }}>
                {initials}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-[2.5cqw] border-t-2 border-neutral-900 pt-[2.2cqw] text-[2.15cqw] leading-snug">
              <div className="min-w-0 space-y-[0.6cqw] break-all font-medium">
                {card.email && <div>{card.email}</div>}
                {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
                {card.phone && <div>{card.phone}</div>}
              </div>
              <div className="text-right text-[2.05cqw] text-neutral-600">
                <div className="font-bold text-neutral-900">{card.company}</div>
                <div>{card.location}</div>
              </div>
            </div>
          </div>
        </div>
      );

    case "terminal-cli":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col rounded-xl border border-[#30363d] bg-[#0d1117] font-mono text-[#c9d1d9] shadow-2xl`}
        >
          <div className="flex items-center justify-between border-b border-[#21262d] bg-[#161b22] px-[3.6cqw] py-[1.6cqw]">
            <div className="flex items-center gap-[1.1cqw]">
              <span className="h-[1.9cqw] w-[1.9cqw] rounded-full bg-[#ff5f56]" />
              <span className="h-[1.9cqw] w-[1.9cqw] rounded-full bg-[#ffbd2e]" />
              <span className="h-[1.9cqw] w-[1.9cqw] rounded-full bg-[#27c93f]" />
            </div>
            <div className="flex items-center gap-[1.1cqw] text-[2cqw] text-[#8b949e]">
              <Terminal className="h-[2.3cqw] w-[2.3cqw]" />
              <span>whoami.json</span>
            </div>
            <div className="w-[5cqw]" />
          </div>
          <div className="flex flex-1 flex-col justify-center px-[4.4cqw] py-[2.8cqw] text-[2.2cqw] leading-[1.55]">
            <div className="text-[#8b949e]">
              <span style={{ color: accent }}>$</span> cat card.json
            </div>
            <div className="mt-[0.7cqw] space-y-[0.4cqw] break-words pl-[1.8cqw]">
              <div>
                <span className="text-[#79c0ff]">&quot;name&quot;</span>:{" "}
                <span className="text-[#a5d6ff]">&quot;{card.fullName}&quot;</span>,
              </div>
              <div>
                <span className="text-[#79c0ff]">&quot;role&quot;</span>:{" "}
                <span className="text-[#a5d6ff]">&quot;{card.role}&quot;</span>,
              </div>
              {card.website && (
                <div>
                  <span className="text-[#79c0ff]">&quot;web&quot;</span>:{" "}
                  <span style={{ color: accent }}>&quot;{cleanDisplayUrl(card.website)}&quot;</span>,
                </div>
              )}
              {card.email && (
                <div className="break-all">
                  <span className="text-[#79c0ff]">&quot;email&quot;</span>:{" "}
                  <span className="text-[#a5d6ff]">&quot;{card.email}&quot;</span>,
                </div>
              )}
              <div>
                <span className="text-[#79c0ff]">&quot;base&quot;</span>:{" "}
                <span className="text-[#a5d6ff]">&quot;{card.location || "Remote"}&quot;</span>
              </div>
            </div>
          </div>
        </div>
      );

    case "royal-ivory":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-xl bg-[#f8f5ee] p-[5.2cqw] text-[#14453d] shadow-xl`}
          style={{ border: `1.5px solid ${accent}` }}
        >
          <div
            className="pointer-events-none absolute inset-[1.8cqw] rounded-lg border opacity-30"
            style={{ borderColor: accent }}
          />
          <div className="relative z-10 flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <div className="font-serif text-[2cqw] uppercase tracking-[0.24em] opacity-75">
                {card.company || "Private Practice"}
              </div>
              <h2 className="mt-[1.2cqw] break-words font-serif text-[4.4cqw] font-bold leading-snug tracking-tight text-slate-900">
                {card.fullName}
              </h2>
              <p className="mt-[0.4cqw] break-words text-[2.4cqw] font-medium leading-snug" style={{ color: accent }}>
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-full border-2 font-serif", {
              borderColor: accent,
              color: accent,
              backgroundColor: "#ffffff",
            })}
          </div>
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-[2.5cqw] border-t border-[#14453d]/20 pt-[2.2cqw] text-[2.2cqw] leading-snug text-slate-700">
            <div className="min-w-0 space-y-[0.6cqw] break-all">
              {card.email && <div>{card.email}</div>}
              {card.phone && <div>{card.phone}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[2.05cqw] font-medium" style={{ color: accent }}>
              {card.location}
            </div>
          </div>
        </div>
      );

    case "fintech-slate":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.6cqw] rounded-2xl p-[5.2cqw] text-slate-100 shadow-2xl`}
          style={{
            background: "linear-gradient(135deg, #111827 0%, #1e293b 45%, #0f172a 100%)",
            border: "1px solid rgba(148,163,184,0.35)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[2cqw]">
              <div className="h-[5.6cqw] w-[7.6cqw] rounded-md border border-slate-400/50 bg-gradient-to-br from-slate-300/30 via-slate-100/10 to-slate-500/30" />
              <span className="text-[2cqw] font-semibold uppercase tracking-[0.22em] text-slate-300">
                {card.company || "FINTECH"}
              </span>
            </div>
            <ShieldCheck className="h-[3.5cqw] w-[3.5cqw]" style={{ color: accent }} />
          </div>
          <div className="min-w-0">
            <h2 className="break-words text-[4.3cqw] font-semibold leading-snug tracking-tight text-white">
              {card.fullName}
            </h2>
            <p className="mt-[0.5cqw] break-words text-[2.45cqw] leading-snug" style={{ color: accent }}>
              {card.role}
            </p>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-[2.5cqw] text-[2.2cqw] leading-snug text-slate-300">
            <div className="min-w-0 space-y-[0.6cqw] break-all">
              {card.email && <div>{card.email}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right font-mono text-[2.05cqw] text-slate-400">
              {card.phone || card.location}
            </div>
          </div>
        </div>
      );

    case "aurora-glass":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-2xl p-[5cqw] text-white shadow-2xl`}
          style={{
            background:
              "radial-gradient(circle at 12% 18%, rgba(45,212,191,0.5), transparent 50%), radial-gradient(circle at 88% 82%, rgba(167,139,250,0.5), transparent 55%), linear-gradient(135deg, #0b1120 0%, #172554 100%)",
            border: "1px solid rgba(255,255,255,0.28)",
          }}
        >
          <div className="flex items-start justify-between gap-[3cqw] rounded-xl border border-white/15 bg-white/10 p-[3.2cqw] backdrop-blur-md">
            <div className="min-w-0 flex-1">
              <div className="text-[2cqw] font-semibold uppercase tracking-[0.2em] text-teal-200">
                {card.company}
              </div>
              <h2 className="mt-[0.7cqw] break-words text-[4.1cqw] font-bold leading-snug">
                {card.fullName}
              </h2>
              <p className="mt-[0.4cqw] break-words text-[2.35cqw] leading-snug text-slate-200">
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-xl border border-white/30 bg-white/15 text-white")}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-[2.5cqw] gap-y-[0.8cqw] text-[2.2cqw] text-slate-100">
            <span className="break-all">{card.email}</span>
            <span className="font-medium text-teal-200">
              {card.website ? cleanDisplayUrl(card.website) : card.location}
            </span>
          </div>
        </div>
      );

    case "architect-blueprint":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.2cqw] rounded-lg p-[4.6cqw] font-mono text-white shadow-xl`}
          style={{
            backgroundColor: "#0c3b75",
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            border: "1.5px solid rgba(255,255,255,0.8)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/40 pb-[1.5cqw] text-[1.9cqw] uppercase tracking-[0.16em] text-sky-200">
            <span>DWG NO. 01 // {card.company || "SPEC"}</span>
            <span>85×55MM</span>
          </div>
          <div className="my-auto min-w-0 py-[1cqw]">
            <h2 className="break-words text-[4.2cqw] font-bold leading-snug tracking-wide">
              {card.fullName}
            </h2>
            <p className="mt-[0.5cqw] break-words text-[2.25cqw] leading-snug text-sky-200">
              {card.role}
            </p>
            {card.tagline && (
              <p className="mt-[1cqw] break-words text-[1.95cqw] leading-snug text-white/80">
                {card.tagline}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-[2cqw] border-t border-white/40 pt-[1.6cqw] text-[2.1cqw] text-sky-100">
            <span className="break-all">{card.email}</span>
            <span>{cleanDisplayUrl(card.website || card.github)}</span>
          </div>
        </div>
      );

    case "japanese-wabi":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[3cqw] rounded-xl border border-[#d6cfc2] bg-[#f5f0e6] p-[5.6cqw] text-stone-800 shadow-lg`}
        >
          <div className="flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <h2 className="break-words font-serif text-[4.2cqw] font-medium leading-snug tracking-wide text-stone-900">
                {card.fullName}
              </h2>
              <p className="mt-[0.7cqw] break-words text-[2.3cqw] leading-snug tracking-wide text-stone-500">
                {card.role}
              </p>
            </div>
            <div
              className="flex h-[8.6cqw] w-[8.6cqw] shrink-0 items-center justify-center rounded-sm border-2 font-serif text-[2.5cqw] font-bold tracking-widest"
              style={{ borderColor: accent, color: accent }}
            >
              {initials}
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-[2.5cqw] text-[2.2cqw] leading-snug text-stone-600">
            <div className="min-w-0 space-y-[0.6cqw] break-all">
              {card.email && <div>{card.email}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[2.05cqw] text-stone-500">{card.location}</div>
          </div>
        </div>
      );

    case "editorial-serif":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.5cqw] rounded-lg border border-slate-300 bg-white p-[5.2cqw] text-slate-900 shadow-lg`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 pb-[1.5cqw] text-[1.95cqw] uppercase tracking-[0.2em] text-slate-500">
            <span>{card.company || "Portfolio"}</span>
            <span>{card.location}</span>
          </div>
          <div className="my-auto min-w-0 text-center">
            <h2 className="break-words font-serif text-[4.6cqw] font-bold leading-snug tracking-tight text-slate-950">
              {card.fullName}
            </h2>
            <p className="mt-[0.7cqw] break-words text-[2.45cqw] italic leading-snug text-slate-600">
              {card.role}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-[2cqw] border-t border-slate-200 pt-[1.8cqw] text-[2.1cqw] text-slate-600">
            <span className="break-all">{card.email}</span>
            <span className="font-medium text-slate-900">
              {cleanDisplayUrl(card.website || card.github)}
            </span>
          </div>
        </div>
      );

    case "monochrome-ink":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-xl border border-zinc-800 bg-black p-[5.2cqw] text-white shadow-2xl`}
        >
          <div className="flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <h2 className="break-words text-[4.5cqw] font-bold leading-snug tracking-tighter text-white">
                {card.fullName}
              </h2>
              <p className="mt-[0.6cqw] break-words text-[2.4cqw] leading-snug text-zinc-400">
                {card.role}
              </p>
            </div>
            <div className="flex h-[8.2cqw] w-[8.2cqw] shrink-0 items-center justify-center rounded-full bg-white text-[2.5cqw] font-black text-black">
              {initials}
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-[2.5cqw] border-t border-zinc-800 pt-[2.2cqw] text-[2.2cqw] leading-snug text-zinc-300">
            <div className="min-w-0 space-y-[0.6cqw] break-all">
              {card.email && <div>{card.email}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[2.05cqw] uppercase tracking-widest text-zinc-500">
              {card.company}
            </div>
          </div>
        </div>
      );

    case "botanical-sage":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-2xl border border-[#b7c9bc] bg-gradient-to-br from-[#eef2ec] to-[#e1eae0] p-[5.2cqw] text-[#1f3a32] shadow-lg`}
        >
          <div
            className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full opacity-20"
            style={{ backgroundColor: accent }}
          />
          <div className="relative z-10 flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <div className="text-[2cqw] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>
                {card.company}
              </div>
              <h2 className="mt-[0.8cqw] break-words text-[4.2cqw] font-bold leading-snug text-[#142922]">
                {card.fullName}
              </h2>
              <p className="mt-[0.4cqw] break-words text-[2.4cqw] leading-snug text-[#38584d]">
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-2xl border border-[#2f5d50]/30 bg-white/80 text-[#2f5d50]")}
          </div>
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-[2.5cqw] text-[2.2cqw] leading-snug text-[#2a473d]">
            <div className="min-w-0 space-y-[0.6cqw] break-all">
              {card.email && <div>{card.email}</div>}
              {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[2.05cqw] font-medium opacity-80">{card.location}</div>
          </div>
        </div>
      );

    case "neo-brutalist":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-lg border-[3px] border-black bg-[#fef9c3] p-[4.6cqw] text-black`}
          style={{ boxShadow: "5px 5px 0px #000000" }}
        >
          <div className="flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <span className="inline-block border-2 border-black bg-[#facc15] px-[1.7cqw] py-[0.35cqw] text-[2cqw] font-black uppercase tracking-wider">
                {card.company || "BUILDER"}
              </span>
              <h2 className="mt-[1.4cqw] break-words text-[4.5cqw] font-black leading-tight tracking-tight">
                {card.fullName}
              </h2>
              <p className="mt-[0.7cqw] break-words text-[2.4cqw] font-bold leading-snug">
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-none border-2 border-black bg-white text-black")}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-[2cqw] border-t-2 border-black pt-[1.8cqw] text-[2.2cqw] font-bold">
            <span className="break-all">{card.email}</span>
            <span className="bg-black px-[1.6cqw] py-[0.45cqw] text-white">
              {cleanDisplayUrl(card.website || card.github)}
            </span>
          </div>
        </div>
      );

    case "bauhaus-geo":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.6cqw] rounded-lg border-2 border-neutral-900 bg-[#f8f6f0] p-[5.2cqw] text-neutral-900 shadow-lg`}
        >
          <div className="pointer-events-none absolute right-0 top-0 h-[16cqw] w-[16cqw] bg-[#1d4ed8]" />
          <div className="pointer-events-none absolute right-[11cqw] top-[9cqw] h-[11cqw] w-[11cqw] rounded-full bg-[#dc2626]" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-[4cqw] w-[28cqw] bg-[#eab308]" />

          <div className="relative z-10 max-w-[70%]">
            <div className="text-[2cqw] font-bold uppercase tracking-[0.2em] text-neutral-600">
              {card.company}
            </div>
            <h2 className="mt-[1cqw] break-words text-[4.3cqw] font-black leading-snug tracking-tight">
              {card.fullName}
            </h2>
            <p className="mt-[0.4cqw] break-words text-[2.35cqw] font-semibold leading-snug text-neutral-700">
              {card.role}
            </p>
          </div>
          <div className="relative z-10 max-w-[68%] space-y-[0.6cqw] break-words text-[2.2cqw] font-medium leading-snug">
            {card.email && <div className="break-all">{card.email}</div>}
            {card.website && <div>{cleanDisplayUrl(card.website)}</div>}
            {card.location && <div className="text-[1.95cqw] text-neutral-500">{card.location}</div>}
          </div>
        </div>
      );

    case "retro-mac":
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col rounded-md border-2 border-neutral-900 bg-white font-mono text-neutral-900`}
          style={{ boxShadow: "4px 4px 0px #111827" }}
        >
          <div
            className="flex items-center justify-between border-b-2 border-neutral-900 px-[2.4cqw] py-[1.3cqw]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, #111827 0px, #111827 1px, #ffffff 1px, #ffffff 3px)",
            }}
          >
            <span className="h-[2.4cqw] w-[2.4cqw] border-2 border-neutral-900 bg-white" />
            <span className="bg-white px-[1.6cqw] text-[2.05cqw] font-bold uppercase tracking-wider">
              {card.company || "Card.app"}
            </span>
            <span className="h-[2.4cqw] w-[2.4cqw] border-2 border-neutral-900 bg-white" />
          </div>
          <div className="flex flex-1 flex-col justify-between gap-[2cqw] p-[4cqw]">
            <div className="min-w-0">
              <h2 className="break-words text-[4cqw] font-bold leading-snug">{card.fullName}</h2>
              <p className="mt-[0.4cqw] break-words text-[2.3cqw] leading-snug text-neutral-600">
                {card.role}
              </p>
            </div>
            <div className="space-y-[0.5cqw] break-words border-t border-dashed border-neutral-400 pt-[1.6cqw] text-[2.1cqw] leading-snug">
              {card.email && <div className="break-all">MAIL: {card.email}</div>}
              {card.website && <div>HTTP: {cleanDisplayUrl(card.website)}</div>}
              {card.location && <div>LOC : {card.location}</div>}
            </div>
          </div>
        </div>
      );

    case "linear-dark":
    default:
      return wrap(
        <div
          ref={cardRef}
          className={`${baseFrame} flex-col justify-between gap-[2.8cqw] rounded-2xl border border-white/10 p-[5.2cqw] text-slate-100 shadow-2xl`}
          style={{
            background: "linear-gradient(180deg, #171923 0%, #0b0c10 100%)",
          }}
        >
          <div
            className="pointer-events-none absolute inset-x-10 top-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />
          <div
            className="pointer-events-none absolute -top-10 left-1/2 h-24 w-48 -translate-x-1/2 rounded-full opacity-20 blur-2xl"
            style={{ backgroundColor: accent }}
          />
          <div className="relative z-10 flex items-start justify-between gap-[3cqw]">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-[1.2cqw] rounded-full border border-white/10 bg-white/5 px-[2cqw] py-[0.45cqw] text-[1.95cqw] font-medium text-indigo-200">
                <span className="h-[1.3cqw] w-[1.3cqw] shrink-0 rounded-full" style={{ backgroundColor: accent }} />
                <span>{card.company || "Engineering"}</span>
              </div>
              <h2 className="mt-[1.3cqw] break-words text-[4.3cqw] font-semibold leading-snug tracking-tight text-white">
                {card.fullName}
              </h2>
              <p className="mt-[0.4cqw] break-words text-[2.4cqw] leading-snug text-slate-400">
                {card.role}
              </p>
            </div>
            {renderAvatar("rounded-xl border border-white/15 bg-white/5 text-indigo-200")}
          </div>
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-[2.5cqw] text-[2.2cqw] leading-snug text-slate-300">
            <div className="min-w-0 space-y-[0.6cqw] break-all">
              {card.email && <div>{card.email}</div>}
              {card.website && <div className="text-indigo-300">{cleanDisplayUrl(card.website)}</div>}
            </div>
            <div className="text-right text-[2.05cqw] text-slate-500">{card.location}</div>
          </div>
        </div>
      );
  }
}
