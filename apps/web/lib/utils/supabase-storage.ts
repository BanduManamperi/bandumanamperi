import { supabase } from "@/lib/supabase/client"

export function getStorageUrl(bucket: string, path: string | null): string | null {
    if (!path) return null
    
    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path
    }
    
    const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(path)
    
    return data.publicUrl
}

export function getExhibitionImageUrl(path: string | null): string | null {
    return getStorageUrl("exhibitions", path)
}

export function getArtworkImageUrl(path: string | null): string | null {
    return getStorageUrl("artworks", path)
}

export function generateExhibitionSlug(name: string, year?: string): string {
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    
    if (year) {
        return `${slug}-${year}`
    }
    
    return slug
}

