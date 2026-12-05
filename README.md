# Business Card Generator

A zero-database, **16-style** digital business card studio built with Next.js, TypeScript, and Tailwind CSS — designed for instant **iOS AirDrop**, **Android Quick Share**, native **Contacts (`.vcf`)** import, scannable **QR codes**, PWA home-screen passes, and pluggable **Apple Wallet (`.pkpass`) / Google Wallet** pass signing.

## Features

- **16 Distinct Designer Styles** across 4 categories (not simple color swaps — distinct grid geometry, typography, borders, and finishes):
  - **Formal:** Executive Obsidian, Boardroom Ivory, FinTech Metal, Monochrome Ink
  - **Tech:** Cyberpunk 2077 HUD, Developer Terminal, Linear Stealth, Aurora Glass, CAD Blueprint
  - **Editorial:** Swiss International, Wabi-Sabi Minimal, Editorial Magazine, Brisbane Botanical
  - **Creative:** Neo-Brutalist, Bauhaus Geometric, Classic Mac 1984
- **Native Mobile Transfer ($0, iOS & Android):**
  - **AirDrop / Quick Share (`navigator.share`):** Shares the actual `.vcf` contact file natively on supported mobile browsers, gracefully falling back to the shareable card URL.
  - **Save to Contacts (`.vcf`):** RFC 6350 vCard 3.0 export with optional embedded avatar photo — opens native iOS & Android Contacts import directly.
  - **Front & Back Flip + Live QR Code:** Switch QR payload between the interactive mobile card link (`/card?c=...`) and an offline direct-scan vCard.
  - **Fullscreen Phone Card (`/card`) + PWA Manifest:** Tap *Add to Home Screen* on iOS or Android to carry your card like a native wallet pass.
  - **3× High-DPI PNG Export:** Download crisp front or back card images.
- **Zero-Database URL Sharing:** Card state encodes cleanly into a compact base64url query parameter (`?c=...`) with input sanitisation and length caps.
- **Pluggable Apple Wallet & Google Wallet APIs:**
  - `POST /api/wallet/apple` — constructs a valid Apple `pass.json` blueprint and checks for Pass Type ID signing certs.
  - `POST /api/wallet/google` — constructs a valid Google Wallet `GenericObject` payload and checks for issuer service account credentials.
  - `GET /api/vcard?c=...` — direct downloadable `.vcf` endpoint.

## Design Decisions

| Decision | Why |
| --- | --- |
| **vCard 3.0 + Web Share API as the $0 default** | Apple Wallet `.pkpass` requires a paid US$99/yr Apple Developer Pass Type ID certificate; vCard + AirDrop/Quick Share + PWA gives 100% native iOS & Android UX for $0 while keeping Wallet API routes ready to plug in. |
| **Stateless base64url URL codec (`?c=...`)** | Users can DIY a card and share a live `/card?c=...` link immediately with zero signup, zero database cost, and zero PII stored on any server. |
| **Client-side QR generation (`qrcode`)** | Works offline after load and never sends user contact details to a third-party QR service. |

## Run Locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for the DIY studio, or `/card` for the fullscreen mobile presentation view.

## Tests & Validation

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Licence

MIT
