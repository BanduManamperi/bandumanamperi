import Artworks from "@/components/artworks";
import { getArtworks } from "@/lib/actions/artworks";
import { getExhibitions } from "@/lib/actions/exhibitions";
import { listSeries } from "@/lib/actions/series";

export default async function ArtworksPage() {
    const [artworks, series, exhibitions] = await Promise.all([
        getArtworks({ includeDrafts: true }),
        listSeries().catch(() => []),
        getExhibitions().catch(() => []),
    ]);
    return <Artworks initialArtworks={artworks} series={series} exhibitions={exhibitions} />;
}
