import { NextRequest, NextResponse } from "next/server";
import { decodeCardFromParam } from "@/lib/share-codec";
import { buildVCard, buildVCardFilename } from "@/lib/vcard";

export async function GET(request: NextRequest) {
  const param = request.nextUrl.searchParams.get("c");
  const card = decodeCardFromParam(param);
  const vcf = buildVCard(card, false);
  const filename = buildVCardFilename(card.fullName);

  return new NextResponse(vcf, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
