export interface InternshipStat {
    value: string;
    label: string;
    detail: string;
}

export interface InternshipWeek {
    id: string;
    label: string;
    range: string;
    title: string;
    summary: string;
    highlights: string[];
    image: string;
    media_count: number;
}

export interface InternshipDay {
    day: number;
    date: string;
    display_date: string;
    week: number;
    title: string;
    excerpt: string;
    image: string;
    media_count: number;
}

export interface InternshipStep {
    number: string;
    title: string;
    description: string;
    tags: string[];
}

export interface InternshipGalleryItem {
    src: string;
    alt: string;
    caption: string;
    date: string;
    chapter: string;
}

export interface Internship {
    title: string;
    eyebrow: string;
    school: string;
    location: string;
    country: string;
    period: string;
    duration: string;
    log_id: string;
    summary: string;
    intro: string;
    site_url: string;
    hero_images: string[];
    stats: InternshipStat[];
    weeks: InternshipWeek[];
    days: InternshipDay[];
    steps: InternshipStep[];
    gallery: InternshipGalleryItem[];
}
