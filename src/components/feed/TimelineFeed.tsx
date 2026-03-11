"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { TimelineEventWithProfile } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import { Play, BookOpen, PenLine, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";


const eventConfig = {
    work_created: {
        icon: Sparkles,
        label: (meta: Record<string, unknown>) =>
            `最高傑作を登録しました`,
        color: "text-amber-500",
        bgColor: "bg-amber-50",
    },
    work_title_changed: {
        icon: PenLine,
        label: (meta: Record<string, unknown>) =>
            `最高傑作を変更しました`,
        color: "text-blue-500",
        bgColor: "bg-blue-50",
    },
    episode_added: {
        icon: BookOpen,
        label: (meta: Record<string, unknown>) =>
            `最高傑作を更新しました`,
        color: "text-green-500",
        bgColor: "bg-green-50",
    },
};

export function TimelineFeed() {
    const supabase = createClient();

    const { data: events, isLoading, isError } = useQuery({
        queryKey: ["timeline"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("timeline_events")
                .select(
                    `
          *,
          profiles:user_id (username, display_name, avatar_url),
          works:work_id (title)
        `
                )
                .order("created_at", { ascending: false })
                .limit(30);

            if (error) throw error;
            return data as unknown as TimelineEventWithProfile[];
        },
        refetchInterval: 300_000,
        staleTime: 60_000,
        retry: 2,
        retryDelay: 1000,
    });

    if (isLoading) {
        return (
            <div className="space-y-3 p-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex gap-3 animate-pulse">
                        <div className="h-8 w-8 rounded-full bg-muted" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 w-2/3 rounded bg-muted" />
                            <div className="h-3 w-1/2 rounded bg-muted" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                <p className="text-sm text-mp-text-muted">読み込みに失敗しました</p>
            </div>
        );
    }

    if (!events?.length) {
        return (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <Activity className="h-10 w-10 text-mp-text-muted/30 mb-3" />
                <p className="text-sm text-mp-text-muted">まだ更新がありません</p>
            </div>
        );
    }

    return (
        <div className="divide-y divide-mp-border-light/50">
            <>
                {events.map((event, index) => {
                    const config = eventConfig[event.event_type as keyof typeof eventConfig];
                    if (!config) return null;
                    const Icon = config.icon;

                    return (
                        <div
                            key={event.id}
                            className="flex items-start gap-3 p-4 hover:bg-mp-bg-warm/50 transition-colors group"
                        >
                            <Avatar className="h-8 w-8 mt-0.5 ring-1 ring-mp-border-light">
                                <AvatarImage src={event.profiles?.avatar_url ?? undefined} />
                                <AvatarFallback className="bg-mp-sub text-xs">
                                    {event.profiles?.display_name?.[0] ?? "U"}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm leading-relaxed">
                                    <span className="font-semibold text-mp-text">
                                        {event.profiles?.display_name}
                                    </span>
                                    <span className="text-mp-text-muted">
                                        {" "}が{config.label(event.meta)}
                                    </span>
                                </p>
                                <p className="text-sm text-mp-primary font-medium mt-0.5 truncate">
                                    {event.works?.title}
                                </p>
                                <p className="text-xs text-mp-text-muted mt-1">
                                    {formatDistanceToNow(new Date(event.created_at), {
                                        addSuffix: true,
                                        locale: ja,
                                    })}
                                </p>
                            </div>
                            <Link
                                href={`/users/${event.profiles?.username}`}
                                className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center h-7 w-7 rounded-full bg-mp-primary/10 hover:bg-mp-primary/20 text-mp-primary shrink-0 mt-1"
                            >
                                <Play className="h-3 w-3 ml-0.5" />
                            </Link>
                        </div>
                    );
                })}
            </>
        </div>
    );
}

function Activity(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
        >
            <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
        </svg>
    );
}
