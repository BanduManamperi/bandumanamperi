export const STUDIO_URL = (process.env.NEXT_PUBLIC_STUDIO_URL || "https://studio.bandumanamperi.com").replace(/\/$/, "");

export const STUDIO_HOST = new URL(STUDIO_URL).host;

export function studioUrl(path = "/") {
    return `${STUDIO_URL}${path}`;
}

const STUDIO_PLACE = "Bandu Manamperi's Home & Studio";
const STUDIO_COORDS = "6.7201115,79.9979091";

export const STUDIO_MAPS = {
    google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STUDIO_PLACE)}`,
    apple: `https://maps.apple.com/?ll=${STUDIO_COORDS}&z=16&q=${encodeURIComponent(STUDIO_PLACE)}`,
};
