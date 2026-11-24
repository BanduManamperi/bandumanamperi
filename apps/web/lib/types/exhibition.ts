export interface Exhibition {
    id: string
    title: string
    type: 'solo' | 'group' | 'online'
    year: number
    startDate?: string
    endDate?: string
    venue: string
    location: string
    curator?: string
    description?: string
    artworksCount?: number
    featured?: boolean
    imageUrl: string
    imageAlt?: string
    slug: string
    organizer?: string
    website?: string
    catalog?: string
    press?: Array<{
        title: string
        publication: string
        url?: string
        date?: string
    }>
    artworks?: string[]
    status?: 'upcoming' | 'ongoing' | 'past'
}

