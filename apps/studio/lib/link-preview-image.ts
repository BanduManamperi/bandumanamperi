import { getImageProps } from "next/image";

const LINK_PREVIEW_WIDTH_PX = 1200;

export function linkPreviewImage(src: string): string {
    // next/image sets `src` to the 2x size, so half the width gives exactly LINK_PREVIEW_WIDTH_PX.
    // It demands a height, which has no effect on the URL.
    const halfWidth = LINK_PREVIEW_WIDTH_PX / 2;
    return getImageProps({ src, alt: "", width: halfWidth, height: halfWidth }).props.src;
}
