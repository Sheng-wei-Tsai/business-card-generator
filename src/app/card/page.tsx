import { MobileCardView } from "@/components/MobileCardView";
import { decodeCardFromParam } from "@/lib/share-codec";

export default async function MobileCardPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const params = await searchParams;
  const card = decodeCardFromParam(params.c);
  return <MobileCardView card={card} />;
}
