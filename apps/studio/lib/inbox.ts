import { HONEYPOT_FIELD, STUDIO_EMAIL } from "@/lib/studio";

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL || STUDIO_EMAIL;

export function sentByBot(formData: FormData): boolean {
    return Boolean(String(formData.get(HONEYPOT_FIELD) ?? "").trim());
}
