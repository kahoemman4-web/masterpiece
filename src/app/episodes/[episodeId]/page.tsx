import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { EpisodeReader } from "@/components/episode/EpisodeReader";
import { EpisodeNav } from "@/components/episode/EpisodeNav";
import { PdfExport } from "@/components/episode/PdfExport";
import { EpisodePvCounter } from "./pv-counter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import type { Episode, Work, Profile } from "@/types";

interface PageProps {
    params: Promise<{ episodeId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { episodeId } = await params;
    const supabase = await createClient();
    const { data: episode } = await supabase
        .from("episodes")
        .select("title, works:work_id (title)")
        .eq("id", episodeId)
        .single();

    if (!episode) return { title: "エピソード" };
    const work = (episode as unknown as { works: { title: string } }).works;
    return {
        title: `${episode.title} – ${work?.title}`,
    };
}

export default async function EpisodePage({ params }: PageProps) {
    const { episodeId } = await params;
    const supabase = await createClient();

    // Fetch episode with work and profile
    const { data: episode } = await supabase
        .from("episodes")
        .select("*")
        .eq("id", episodeId)
        .single();

    if (!episode) notFound();

    const ep = episode as Episode;

    // Fetch work
    const { data: work } = await supabase
        .from("works")
        .select("*")
        .eq("id", ep.work_id)
        .single();

    if (!work) notFound();

    const w = work as Work;

    // Fetch profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", w.user_id)
        .single();

    // Fetch all episodes for nav
    const { data: allEpisodes } = await supabase
        .from("episodes")
        .select("id, sort_order, title")
        .eq("work_id", w.id)
        .order("sort_order", { ascending: true });

    const episodes = (allEpisodes ?? []) as Pick<Episode, "id" | "sort_order" | "title">[];
    const currentIndex = episodes.findIndex((e) => e.id === episodeId);
    const prevEpisode = currentIndex > 0 ? episodes[currentIndex - 1] : null;
    const nextEpisode =
        currentIndex < episodes.length - 1 ? episodes[currentIndex + 1] : null;

    const prof = profile as Profile | null;

    return (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
            {/* Author header */}
            {prof && (
                <Link
                    href={`/users/${prof.username}`}
                    className="flex items-center gap-3 mb-8 p-4 rounded-xl bg-mp-bg-warm/50 border border-mp-border-light/50 hover:border-mp-primary/30 transition-colors group"
                >
                    <Avatar className="h-10 w-10 ring-2 ring-mp-primary/20">
                        <AvatarImage src={prof.avatar_url ?? undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-mp-primary to-mp-gold text-white text-sm font-bold">
                            {prof.display_name?.[0] ?? "U"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-mp-text group-hover:text-mp-primary transition-colors">
                            {prof.display_name}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-mp-text-muted">
                            <Crown className="h-3 w-3 text-mp-primary" />
                            {w.title}
                        </div>
                    </div>
                </Link>
            )}

            {/* Episode title */}
            <div className="mb-10">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="text-sm text-mp-primary font-semibold mb-2">
                            第{ep.sort_order}話
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-mp-text leading-tight">
                            {ep.title}
                        </h1>
                    </div>
                    <PdfExport
                        workTitle={w.title}
                        authorName={prof?.display_name ?? ""}
                        episodeTitle={ep.title}
                        episodeOrder={ep.sort_order}
                        body={ep.body}
                    />
                </div>
            </div>

            {/* Episode body */}
            <EpisodeReader body={ep.body} />

            {/* Navigation */}
            <EpisodeNav prev={prevEpisode} next={nextEpisode} />

            {/* PV counter */}
            <EpisodePvCounter episodeId={episodeId} />
        </div>
    );
}
