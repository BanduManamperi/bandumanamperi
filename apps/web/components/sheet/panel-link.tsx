"use client";

import React from "react";
import { goToPanel } from "@/components/horizontal-scroll-store";

export function PanelLink({
    panelId,
    className,
    children,
    ...rest
}: { panelId: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
    return (
        <a
            href={`#${panelId}`}
            className={className}
            onClick={(e) => {
                e.preventDefault();
                goToPanel(panelId);
            }}
            {...rest}
        >
            {children}
        </a>
    );
}
