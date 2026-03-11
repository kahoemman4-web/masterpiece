"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { EpisodeEditor } from "@/components/editor/EpisodeEditor";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import type { Work } from "@/types";

const supabase = createClient();

export default function NewEpisodePage() {
    const router = useRouter();
    const [work, setWork] = useState<Work | null>(null);
    const [loading, setLoading] = useState(true);
    const [nextOrder, setNextOrder] = useState(1);

    useEffect(() => {
        const load = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) return;

            const { data: works } = await supabase
                .from("works")
                .select("*")
                .eq("user_id", user.id)
                .limit(1);

            if (works?.[0]) {
                const w = works[0] as Work;
                setWork(w);

                const { data: episodes } = await supabase
                    .from("episodes")
                    .select("sort_order")
                    .eq("work_id", w.id)
                    .order("sort_order", { ascending: false })
                    .limit(1);

                const order = episodes?.[0]
                    ? (episodes[0] as { sort_order: number }).sort_order + 1
                    : 1;
                setNextOrder(order);
            }
            setLoading(false);
        };
        load();
    }, []);

    const handleSave = useCallback(
        async (title: string, body: string) => {
            if (!work) {
                toast.error("先に作品を登録してください");
                throw new Error("No work");
            }

            const { error } = await supabase.from("episodes").insert({
                work_id: work.id,
                title,
                body,
                sort_order: nextOrder,
            });

            if (error) {
                toast.error("保存に失敗しました", {
                    description: error.message,
                });
                throw error;
            }

            toast.success("エピソードを追加しました");
            router.push("/dashboard");
        },
        [work, nextOrder, router]
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-mp-primary" />
            </div>
        );
    }

    if (!work) {
        return (
            <div className="py-8 text-center">
                <p className="text-mp-text-muted mb-4">
                    先に作品を登録してください
                </p>
                <Link
                    href="/dashboard/work/edit"
                    className="text-mp-primary font-semibold hover:underline"
                >
                    作品を登録する →
                </Link>
            </div>
        );
    }

    return (
        <div className="py-4">
            <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm text-mp-text-muted hover:text-mp-text mb-2 transition-colors"
            >
                <ArrowLeft className="h-4 w-4" />
                ダッシュボード
            </Link>

            <EpisodeEditor
                episodeId="new"
                initialTitle=""
                initialBody=""
                sortOrder={nextOrder}
                workTitle={work.title}
                onSave={handleSave}
            />
        </div>
    );
}
