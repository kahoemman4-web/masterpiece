import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { UserProfile } from "@/components/user/UserProfile";
import { EpisodeList } from "@/components/user/EpisodeList";
import { PvCounter } from "./pv-counter";
import type { Metadata } from "next";
import type { Profile, Work, Episode } from "@/types";

interface PageProps {
    params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { username } = await params;
    const supabase = await createClient();
    const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("username", username)
        .single();

    return {
        title: profile ? `${profile.display_name}の最高傑作` : "ユーザーページ",
    };
}

export default async function UserPage({ params }: PageProps) {
    const { username } = await params;
    const supabase = await createClient();

    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("username", username)
        .single();

    if (!profile) {
        notFound();
    }

    const { data: works } = await supabase
        .from("works")
        .select("*")
        .eq("user_id", profile.id)
        .limit(1);

    const work = (works?.[0] as Work) ?? null;

    let episodes: Episode[] = [];
    if (work) {
        const { data: episodeData } = await supabase
            .from("episodes")
            .select("*")
            .eq("work_id", work.id)
            .order("sort_order", { ascending: true });
        episodes = (episodeData ?? []) as Episode[];
    }

    return (
        <div className="py-8">
            <UserProfile profile={profile as Profile} work={work} />
            {work && <EpisodeList episodes={episodes} />}
            {work && <PvCounter workId={work.id} />}
        </div>
    );
}
