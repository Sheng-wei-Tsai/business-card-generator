"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  FlipHorizontal2,
  Globe,
  Linkedin,
  Mail,
  Pencil,
  Phone,
  QrCode,
  Share2,
  UserPlus,
} from "lucide-react";
import { BusinessCardData } from "@/lib/card-types";
import { encodeCardToParam } from "@/lib/share-codec";
import { downloadVCard, shareCardNatively } from "@/lib/share-actions";
import { BusinessCardCanvas } from "./BusinessCardCanvas";

interface MobileCardViewProps {
  card: BusinessCardData;
}

function toHref(raw: string): string {
  const t = raw.trim();
  if (!t) return "#";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

export function MobileCardView({ card }: MobileCardViewProps) {
  const [side, setSide] = useState<"front" | "back">("front");
  const [toast, setToast] = useState<string>("");

  const param = useMemo(() => encodeCardToParam(card), [card]);
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return `https://business-card-generator-lemon.vercel.app/card?c=${param}`;
    }
    return `${window.location.origin}/card?c=${param}`;
  }, [param]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleShare = async () => {
    try {
      const mode = await shareCardNatively(card, shareUrl);
      if (mode === "file") notify("Contact card shared via AirDrop / Quick Share!");
      else if (mode === "url") notify("Card link shared!");
      else notify("Link copied to clipboard!");
    } catch {
      // Cancelled
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-[#050811] px-4 py-6 text-slate-100">
      <div className="w-full max-w-[420px] min-w-0 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <span className="truncate font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Digital Pass
          </span>
          <button
            type="button"
            onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            {side === "front" ? (
              <QrCode className="h-3.5 w-3.5 text-cyan-300" />
            ) : (
              <FlipHorizontal2 className="h-3.5 w-3.5 text-cyan-300" />
            )}
            <span>{side === "front" ? "Show QR Code" : "Show Card"}</span>
          </button>
        </div>

        <BusinessCardCanvas card={card} side={side} shareUrl={shareUrl} />

        {toast && (
          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
        )}

        {/* Primary Mobile Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              downloadVCard(card);
              notify("Saved native contact (.vcf)!");
            }}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-cyan-400 px-3 py-3 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-cyan-300 sm:text-sm"
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span>Save Contact</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-white/15 bg-white/10 px-3 py-3 text-xs font-semibold text-white transition hover:bg-white/15 sm:text-sm"
          >
            <Share2 className="h-4 w-4 shrink-0 text-cyan-300" />
            <span>AirDrop / Share</span>
          </button>
        </div>

        {/* One-Tap Quick Links */}
        <div className="space-y-1 rounded-2xl border border-white/10 bg-slate-900/75 p-2.5 text-xs">
          {card.email && (
            <QuickLinkRow
              href={`mailto:${card.email}`}
              icon={<Mail className="h-4 w-4 shrink-0 text-cyan-300" />}
              text={card.email}
              label="Email"
            />
          )}
          {card.phone && (
            <QuickLinkRow
              href={`tel:${card.phone}`}
              icon={<Phone className="h-4 w-4 shrink-0 text-cyan-300" />}
              text={card.phone}
              label="Call"
            />
          )}
          {card.website && (
            <QuickLinkRow
              href={toHref(card.website)}
              icon={<Globe className="h-4 w-4 shrink-0 text-cyan-300" />}
              text={card.website.replace(/^https?:\/\//i, "")}
              label="Website"
              external
            />
          )}
          {card.github && (
            <QuickLinkRow
              href={toHref(card.github)}
              icon={<Code2 className="h-4 w-4 shrink-0 text-cyan-300" />}
              text={card.github.replace(/^https?:\/\//i, "")}
              label="GitHub"
              external
            />
          )}
          {card.linkedin && (
            <QuickLinkRow
              href={toHref(card.linkedin)}
              icon={<Linkedin className="h-4 w-4 shrink-0 text-cyan-300" />}
              text={card.linkedin.replace(/^https?:\/\//i, "")}
              label="LinkedIn"
              external
            />
          )}
        </div>

        <div className="flex items-center justify-center pt-1">
          <Link
            href={`/?c=${param}`}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-cyan-300"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Customize or create your own card (16 styles)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function QuickLinkRow({
  href,
  icon,
  text,
  label,
  external = false,
}: {
  href: string;
  icon: React.ReactNode;
  text: string;
  label: string;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="flex min-w-0 items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-slate-200 transition hover:bg-white/5"
    >
      <span className="flex min-w-0 flex-1 items-center gap-2.5">
        {icon}
        <span className="truncate">{text}</span>
      </span>
      <span className="shrink-0 text-[10.5px] font-medium text-slate-500">{label}</span>
    </a>
  );
}
