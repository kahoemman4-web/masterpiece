"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Episode } from "@/types";

interface EpisodeNavProps {
    prev: Pick<Episode, "id" | "sort_order" | "title"> | null;
    next: Pick<Episode, "id" | "sort_order" | "title"> | null;
}

export function EpisodeNav({ prev, next }: EpisodeNavProps) {
    if (!prev && !next) return null;

    return (
        <nav className="flex items-stretch gap-3 border-t border-mp-border-light pt-8 mt-12">
            {prev ? (
                <Link href={`/episodes/${prev.id}`} className="flex-1 group">
                    <Button
                        variant="outline"
                        className="w-full h-auto py-4 px-4 border-mp-border-light hover:border-mp-primary/30 hover:bg-mp-bg-warm/50 flex flex-col items-start gap-1 transition-all"
                    >
                        <span className="flex items-center gap-1 text-xs text-mp-text-muted">
                            <ChevronLeft className="h-3 w-3" />
                            前のエピソード
                        </span>
                        <span className="text-sm font-semibold text-mp-text group-hover:text-mp-primary transition-colors truncate w-full text-left">
                            第{prev.sort_order}話 {prev.title}
                        </span>
                    </Button>
                </Link>
            ) : (
                <div className="flex-1" />
            )}

            {next ? (
                <Link href={`/episodes/${next.id}`} className="flex-1 group">
                    <Button
                        variant="outline"
                        className="w-full h-auto py-4 px-4 border-mp-border-light hover:border-mp-primary/30 hover:bg-mp-bg-warm/50 flex flex-col items-end gap-1 transition-all"
                    >
                        <span className="flex items-center gap-1 text-xs text-mp-text-muted">
                            次のエピソード
                            <ChevronRight className="h-3 w-3" />
                        </span>
                        <span className="text-sm font-semibold text-mp-text group-hover:text-mp-primary transition-colors truncate w-full text-right">
                            第{next.sort_order}話 {next.title}
                        </span>
                    </Button>
                </Link>
            ) : (
                <div className="flex-1" />
            )}
        </nav>
    );
}
