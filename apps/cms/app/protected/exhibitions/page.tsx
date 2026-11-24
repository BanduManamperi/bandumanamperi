import Exhibitions from "@/components/artworks/exhibitions"
import { getArtworks } from "@/lib/actions/artworks"
import { getExhibitions } from "@/lib/actions/exhibitions"

export default async function ExhibitionsPage() {
  const [exhibitions, artworks] = await Promise.all([getExhibitions(), getArtworks({ includeDrafts: true })])
  return <Exhibitions initialExhibitions={exhibitions} allArtworks={artworks} />
}
