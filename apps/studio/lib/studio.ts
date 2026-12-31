export const STUDIO_EMAIL = "bandumanamperi@yahoo.com";

export function mailStudio(subject: string): string {
    return `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export const HONEYPOT_FIELD = "company";

export const WRITE_TOPICS = ["Custom framing", "Conservation and restoration", "Something else"] as const;
