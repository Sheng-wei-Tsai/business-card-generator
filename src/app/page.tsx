import { StudioApp } from "@/components/StudioApp";
import { decodeCardFromParam } from "@/lib/share-codec";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const params = await searchParams;
  const initialCard = decodeCardFromParam(params.c);
  return <StudioApp initialCard={initialCard} />;
}
