"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  FlipHorizontal2,
  Globe,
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
      return `https://business-card-generator.vercel.app/card?c=${param}`;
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
    <div className="flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden bg-[#050811] px-4 py-8 text-slate-100">
      <div className="w-full max-w-[400px] space-y-5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold uppercase tracking-[0.2em] text-cyan-300">
            Digital Pass
          </span>
          <button
            type="button"
            onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:bg-white/10"
          >
            {side === "front" ? <QrCode className="h-3.5 w-3.5 text-cyan-300" /> : <FlipHorizontal2 className="h-3.5 w-3.5 text-cyan-300" />}
            {side === "front" ? "Show QR Code" : "Show Card"}
          </button>
        </div>

        <BusinessCardCanvas card={card} side={side} shareUrl={shareUrl} />

        {toast && (
          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </div>
        )}

        {/* Primary Mobile Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              downloadVCard(card);
              notify("Saved native contact (.vcf)!");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-cyan-300"
          >
            <UserPlus className="h-4 w-4" />
            Save Contact
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <Share2 className="h-4 w-4 text-cyan-300" />
            AirDrop / Share
          </button>
        </div>

        {/* One-Tap Quick Links */}
        <div className="space-y-2 rounded-2xl border border-white/10 bg-slate-900/70 p-3.5 text-xs">
          {card.email && (
            <a
              href={`mailto:${card.email}`}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/5"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Mail className="h-4 w-4 text-cyan-300" />
                <span className="truncate">{card.email}</span>
              </span>
              <span className="text-[10px] text-slate-500">Email</span>
            </a>
          )}
          {card.phone && (
            <a
              href={`tel:${card.phone}`}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/5"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Phone className="h-4 w-4 text-cyan-300" />
                <span className="truncate">{card.phone}</span>
              </span>
              <span className="text-[10px] text-slate-500">Call</span>
            </a>
          )}
          {card.website && (
            <a
              href={toHref(card.website)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/5"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Globe className="h-4 w-4 text-cyan-300" />
                <span className="truncate">{card.website.replace(/^https?:\/\//i, "")}</span>
              </span>
              <span className="text-[10px] text-slate-500">Website</span>
            </a>
          )}
          {card.github && (
            <a
              href={toHref(card.github)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/5"
            >
              <span className="truncate pl-6">{card.github.replace(/^https?:\/\//i, "")}</span>
              <span className="text-[10px] text-slate-500">GitHub</span>
            </a>
          )}
          {card.linkedin && (
            <a
              href={toHref(card.linkedin)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl px-3 py-2 text-slate-200 transition hover:bg-white/5"
            >
              <span className="truncate pl-6">{card.linkedin.replace(/^https?:\/\//i, "")}</span>
              <span className="text-[10px] text-slate-500">LinkedIn</span>
            </a>
          )}
        </div>

        <div className="flex items-center justify-center pt-1">
          <Link
            href={`/?c=${param}`}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-cyan-300"
          >
            <Pencil className="h-3.5 w-3.5" />
            Customize or create your own card (16 styles)
          </Link>
        </div>
      </div>
    </div>
  );
}
