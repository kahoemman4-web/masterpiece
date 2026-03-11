"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { WorkWithProfile } from "@/types";
import { Play, Eye, Crown, Medal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";


const rankBadge = (rank: number) => {
    if (rank === 1)
        return (
            <div className="flex items-center justify-center h-7 w-7 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 text-white text-xs font-bold shadow-sm">
                1
            </div>
        );
    if (rank === 2)
        return (
            <div className="flex items-center justify-center h-7 w-7 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 text-white text-xs font-bold shadow-sm">
                2
            </div>
        );
    if (rank === 3)
        return (
            <div className="flex items-center justify-center h-7 w-7 rounded-full bg-gradient-to-br from-amber-600 to-amber-700 text-white text-xs font-bold shadow-sm">
                3
            </div>
        );
    return (
        <div className="flex items-center justify-center h-7 w-7 rounded-full bg-muted text-mp-text-muted text-xs font-semibold">
            {rank}
        </div>
    );
};

export function RankingFeed() {
    const supabase = createClient();

    const { data: works, isLoading } = useQuery({
        queryKey: ["ranking"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("works")
                .select(
                    `
          *,
          profiles:user_id (username, display_name, avatar_url)
        `
                )
                .order("pv_count", { ascending: false })
                .limit(20);

            if (error) throw error;
            return data as unknown as WorkWithProfile[];
        },
        refetchInterval: 300_000,
    });

    if (isLoading) {
        return (
            <div className="space-y-3 p-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex gap-3 animate-pulse">
                        <div className="h-7 w-7 rounded-full bg-muted" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 w-3/4 rounded bg-muted" />
                            <div className="h-3 w-1/3 rounded bg-muted" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!works?.length) {
        return (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <Crown className="h-10 w-10 text-mp-text-muted/30 mb-3" />
                <p className="text-sm text-mp-text-muted">まだ作品がありません</p>
            </div>
        );
    }

    return (
        <div className="divide-y divide-mp-border-light/50">
            {works.map((work, index) => (
                <div
                    key={work.id}
                    className="flex items-center gap-3 p-4 hover:bg-mp-bg-warm/50 transition-colors group"
                >
                    {rankBadge(index + 1)}
                    <Avatar className="h-7 w-7 ring-1 ring-mp-border-light">
                        <AvatarImage src={work.profiles?.avatar_url ?? undefined} />
                        <AvatarFallback className="bg-mp-sub text-[10px]">
                            {work.profiles?.display_name?.[0] ?? "U"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-mp-text truncate">
                            {work.title}
                        </p>
                        <p className="text-xs text-mp-text-muted">
                            {work.profiles?.display_name}
                        </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-mp-text-muted shrink-0">
                        <Eye className="h-3 w-3" />
                        {work.pv_count.toLocaleString()}
                    </div>
                    <Link
                        href={`/users/${work.profiles?.username}`}
                        className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center h-7 w-7 rounded-full bg-mp-primary/10 hover:bg-mp-primary/20 text-mp-primary shrink-0"
                    >
                        <Play className="h-3 w-3 ml-0.5" />
                    </Link>
                </div>
            ))}
        </div>
    );
}
