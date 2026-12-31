"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

export function ArrowKeys({
    previous,
    next,
    children,
    ...props
}: { previous?: string; next?: string } & React.ComponentProps<"nav">) {
    const router = useRouter();

    const listenForKeys = useCallback(
        (node: HTMLElement | null) => {
            if (!node) return;
            if (previous) router.prefetch(previous);
            if (next) router.prefetch(next);

            const onKey = (e: KeyboardEvent) => {
                if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
                const target = e.target as HTMLElement | null;
                if (target?.closest("input, textarea, select, [contenteditable]")) return;
                if (document.querySelector('[aria-modal="true"], dialog[open]')) return;

                const href = e.key === "ArrowLeft" ? previous : e.key === "ArrowRight" ? next : undefined;
                if (!href) return;
                e.preventDefault();
                router.push(href);
            };
            document.addEventListener("keydown", onKey);
            return () => document.removeEventListener("keydown", onKey);
        },
        [router, previous, next],
    );

    return (
        <nav ref={listenForKeys} {...props}>
            {children}
        </nav>
    );
}
