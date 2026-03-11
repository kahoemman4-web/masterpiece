/* ============================================
   Masterpiece – Type Definitions
   ============================================ */

export interface Profile {
    id: string;
    username: string;
    display_name: string;
    bio: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
}

export interface Work {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    cover_url: string | null;
    pv_count: number;
    created_at: string;
    updated_at: string;
}

export interface Episode {
    id: string;
    work_id: string;
    sort_order: number;
    title: string;
    body: string;
    pv_count: number;
    created_at: string;
    updated_at: string;
}

export type TimelineEventType = 'work_created' | 'work_title_changed' | 'episode_added';

export interface TimelineEvent {
    id: string;
    user_id: string;
    work_id: string;
    event_type: TimelineEventType;
    meta: Record<string, unknown>;
    created_at: string;
}

/* --- Joined / Enriched types for UI --- */

export interface TimelineEventWithProfile extends TimelineEvent {
    profiles: Pick<Profile, 'username' | 'display_name' | 'avatar_url'>;
    works: Pick<Work, 'title'>;
}

export interface WorkWithProfile extends Work {
    profiles: Pick<Profile, 'username' | 'display_name' | 'avatar_url'>;
}

export interface EpisodeWithWork extends Episode {
    works: Pick<Work, 'id' | 'title' | 'user_id'> & {
        profiles: Pick<Profile, 'username' | 'display_name' | 'avatar_url'>;
    };
}

export interface ProfileWithWork extends Profile {
    works: (Work & { episodes: Episode[] })[];
}
