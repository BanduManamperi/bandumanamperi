import { notFound } from "next/navigation"
import { getArtworks } from "@/lib/actions/artworks"
import { getSeries } from "@/lib/actions/series"
import { SeriesDetail } from "@/components/series/series-detail"

export default async function SeriesDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [result, allArtworks] = await Promise.all([getSeries(id), getArtworks({ includeDrafts: true })])
  if (!result) notFound()
  return <SeriesDetail series={result.series} works={result.works} allArtworks={allArtworks} />
}
