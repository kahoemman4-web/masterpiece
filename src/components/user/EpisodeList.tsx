"use client";

import Link from "next/link";
import type { Episode } from "@/types";
import { BookOpen, ChevronRight } from "lucide-react";


interface EpisodeListProps {
    episodes: Episode[];
}

export function EpisodeList({ episodes }: EpisodeListProps) {
    if (episodes.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-mp-border-light bg-mp-bg-warm/30 p-8 text-center">
                <BookOpen className="h-8 w-8 text-mp-text-muted/30 mx-auto mb-2" />
                <p className="text-sm text-mp-text-muted">
                    エピソードはまだありません
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <h3 className="text-lg font-bold text-mp-text flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-mp-primary" />
                エピソード一覧
                <span className="text-sm font-normal text-mp-text-muted">
                    （全{episodes.length}話）
                </span>
            </h3>
            <div className="rounded-xl border border-mp-border-light overflow-hidden">
                {episodes.map((episode, index) => (
                    <div
                        key={episode.id}
                    >
                        <Link
                            href={`/episodes/${episode.id}`}
                            className="flex items-center gap-4 px-5 py-4 hover:bg-mp-bg-warm/60 transition-colors group border-b border-mp-border-light/50 last:border-b-0"
                        >
                            <span className="flex items-center justify-center h-8 w-8 rounded-lg bg-mp-primary/10 text-mp-primary text-sm font-bold shrink-0 group-hover:bg-mp-primary group-hover:text-white transition-all">
                                {episode.sort_order}
                            </span>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-mp-text group-hover:text-mp-primary transition-colors truncate">
                                    {episode.title}
                                </p>
                            </div>
                            <ChevronRight className="h-4 w-4 text-mp-text-muted group-hover:text-mp-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}
