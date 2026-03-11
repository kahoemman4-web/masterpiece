"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { EpisodeEditor } from "@/components/editor/EpisodeEditor";
import { Loader2, ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";
import type { Episode, Work } from "@/types";

const supabase = createClient();

export default function EditEpisodePage() {
    const params = useParams();
    const episodeId = params.episodeId as string;
    const router = useRouter();

    const [episode, setEpisode] = useState<Episode | null>(null);
    const [work, setWork] = useState<Work | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const { data: ep } = await supabase
                .from("episodes")
                .select("*")
                .eq("id", episodeId)
                .single();
            if (!ep) {
                router.push("/dashboard");
                return;
            }
            setEpisode(ep as Episode);

            const { data: w } = await supabase
                .from("works")
                .select("*")
                .eq("id", (ep as Episode).work_id)
                .single();
            setWork(w as Work | null);
            setLoading(false);
        };
        load();
    }, [episodeId]);

    const handleSave = useCallback(
        async (title: string, body: string) => {
            const { error } = await supabase
                .from("episodes")
                .update({ title, body })
                .eq("id", episodeId);
            if (error) {
                toast.error("保存に失敗しました", {
                    description: error.message,
                });
                throw error;
            }
            toast.success("保存しました");
        },
        [episodeId]
    );

    const handleDelete = async () => {
        if (!confirm("このエピソードを削除しますか？")) return;
        const { error } = await supabase
            .from("episodes")
            .delete()
            .eq("id", episodeId);
        if (error) {
            toast.error("削除に失敗しました");
            return;
        }
        toast.success("エピソードを削除しました");
        router.push("/dashboard");
    };

    if (loading || !episode || !work) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-mp-primary" />
            </div>
        );
    }

    return (
        <div className="py-4">
            <div className="flex items-center justify-between mb-2">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-sm text-mp-text-muted hover:text-mp-text transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    ダッシュボード
                </Link>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-1.5"
                >
                    <Trash2 className="h-3.5 w-3.5" />
                    削除
                </Button>
            </div>

            <EpisodeEditor
                episodeId={episodeId}
                initialTitle={episode.title}
                initialBody={episode.body}
                sortOrder={episode.sort_order}
                workTitle={work.title}
                onSave={handleSave}
            />
        </div>
    );
}
