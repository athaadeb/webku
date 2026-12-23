export interface AuthUser {
    id: number;
    name: string;
    email: string;
    is_admin?: boolean;
}

export interface NavSkill {
    name: string;
    category: string;
}

export interface NavProfile {
    name: string;
    role: string;
    location: string;
    portrait: string;
    tagline: string;
    skills: NavSkill[];
}

export interface NavInternship {
    title: string;
    school: string;
    location: string;
    country: string;
    period: string;
    duration: string;
    image: string;
}

export interface NavEducationItem {
    title: string;
    subtitle: string;
    period: string;
}

export interface NavProjectCard {
    id: number;
    title: string;
    slug: string;
    category: string;
    summary: string;
    meta: string;
}

export interface NavPostCard {
    id: number;
    title: string;
    slug: string;
    topic: string;
    excerpt: string;
    date: string;
    reading_minutes: number;
}

export interface NavSocialLink {
    platform: string;
    label: string;
    url: string;
}

export interface NavSearchItem {
    title: string;
    subtitle: string;
    href: string;
    group: string;
}

export interface NavCategory {
    name: string;
    count: number;
    href: string;
}

export interface NavTopic {
    name: string;
    count: number;
    href: string;
}

export interface NavData {
    currentYear?: number;
    profile: NavProfile;
    internship: NavInternship;
    education: NavEducationItem[];
    project_categories: NavCategory[];
    featured_projects: NavProjectCard[];
    latest_projects: NavProjectCard[];
    blog_topics: NavTopic[];
    recommended_posts: NavPostCard[];
    latest_posts: NavPostCard[];
    social_links: NavSocialLink[];
    search_items: NavSearchItem[];
    default_theme: string;
}

export type MegaMenuKey = 'tentang' | 'proyek' | 'blog';
