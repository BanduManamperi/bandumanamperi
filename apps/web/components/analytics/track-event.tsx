"use client";

import { useCallback } from "react";
import posthog from "posthog-js";

export function TrackEvent({ event, properties }: { event: string; properties: Record<string, unknown> }) {
    const key = JSON.stringify(properties);
    const ref = useCallback((el: HTMLSpanElement | null) => {
        if (!el) return;
        posthog.capture(event, JSON.parse(key));
    }, [event, key]);
    return <span hidden ref={ref} />;
}
