import { describe, expect, it } from "vitest";
import { linkPreviewImage } from "./link-preview-image";

describe("linkPreviewImage", () => {
    it("asks the image optimiser for a 1200 px copy of a Supabase original", () => {
        const original = "https://djqvnmqvmstckuafclrq.supabase.co/storage/v1/object/public/artworks/thumbnails/wings%20of%20certainty.jpg?v=2&x=1";

        const preview = new URL(linkPreviewImage(original), "https://portfolio.example");

        expect(preview.origin).toBe("https://portfolio.example");
        expect(preview.pathname).toBe("/_next/image");
        expect(Object.fromEntries(preview.searchParams)).toEqual({ url: original, w: "1200", q: "75" });
    });
});
