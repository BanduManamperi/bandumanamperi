export interface BlogPost {
    id: string
    title: string
    slug: string
    excerpt: string
    content?: string
    author: string
    date: string
    category: string
    tags?: string[]
    imageUrl: string
    imageAlt?: string
    readTime?: string
    featured?: boolean
    published?: boolean
}

