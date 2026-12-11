export interface Skill {
    name: string;
    category: string;
    description: string;
}

export interface Profile {
    name: string;
    role: string;
    location: string;
    tagline: string;
    summary: string;
    portrait: string;
    bio: string[];
    skills: Skill[];
    interests: string[];
}

export interface Project {
    id: number;
    title: string;
    slug: string;
    category: string;
    summary: string;
    description: string;
    role: string;
    tools: string[];
    project_url: string | null;
    is_featured: boolean;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

export interface Post {
    id: number;
    title: string;
    slug: string;
    topics: string[];
    excerpt: string;
    body: string;
    reading_minutes: number;
    published_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface SocialLink {
    id: number;
    platform: string;
    label: string;
    url: string;
    handle: string | null;
    sort_order: number;
    created_at: string;
    updated_at: string;
}
