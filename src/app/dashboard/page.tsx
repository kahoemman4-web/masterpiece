import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, PenLine, BookOpen, Plus, Eye, ArrowRight } from "lucide-react";
import type { Work, Episode } from "@/types";

export const metadata = {
    title: "ダッシュボード",
};

export default async function DashboardPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect("/auth/login");

    // Fetch profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    // Fetch work
    const { data: works } = await supabase
        .from("works")
        .select("*")
        .eq("user_id", user.id)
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
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
            {/* Welcome */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-mp-text">
                    ようこそ、{profile?.display_name ?? "ユーザー"}さん
                </h1>
                <p className="text-sm text-mp-text-muted mt-1">
                    あなたの最高傑作を管理します
                </p>
            </div>

            {/* Work section */}
            {work ? (
                <div className="space-y-6">
                    {/* Work card */}
                    <Card className="border-mp-border-light shadow-sm overflow-hidden">
                        <CardHeader className="bg-gradient-to-r from-mp-bg-warm to-mp-bg pb-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="inline-flex items-center gap-1.5 rounded-full bg-mp-primary px-3 py-1 text-xs font-semibold text-white mb-3">
                                        <Crown className="h-3 w-3" />
                                        最高傑作
                                    </div>
                                    <CardTitle className="text-xl">{work.title}</CardTitle>
                                    {work.description && (
                                        <CardDescription className="mt-1 text-mp-text-muted">
                                            {work.description}
                                        </CardDescription>
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5 text-sm text-mp-text-muted bg-card rounded-lg px-3 py-1.5 shadow-sm">
                                    <Eye className="h-4 w-4" />
                                    {work.pv_count.toLocaleString()} PV
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <Link href="/dashboard/work/edit">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 border-mp-border-light hover:border-mp-primary/30 hover:bg-mp-bg-warm/50"
                                >
                                    <PenLine className="h-3.5 w-3.5" />
                                    作品情報を編集
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>

                    {/* Episodes section */}
                    <Card className="border-mp-border-light shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                            <div>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <BookOpen className="h-5 w-5 text-mp-primary" />
                                    エピソード
                                </CardTitle>
                                <CardDescription>
                                    全{episodes.length}話
                                </CardDescription>
                            </div>
                            <Link href="/dashboard/episodes/new">
                                <Button
                                    size="sm"
                                    className="gap-2 bg-mp-primary hover:bg-mp-primary-light text-white shadow-sm"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    エピソード追加
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardContent>
                            {episodes.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-mp-border-light bg-mp-bg-warm/30 p-8 text-center">
                                    <BookOpen className="h-8 w-8 text-mp-text-muted/30 mx-auto mb-2" />
                                    <p className="text-sm text-mp-text-muted mb-4">
                                        まだエピソードがありません
                                    </p>
                                    <Link href="/dashboard/episodes/new">
                                        <Button
                                            size="sm"
                                            className="gap-2 bg-mp-primary hover:bg-mp-primary-light text-white"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            最初のエピソードを追加
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-mp-border-light overflow-hidden">
                                    {episodes.map((episode) => (
                                        <div
                                            key={episode.id}
                                            className="flex items-center gap-4 px-4 py-3 border-b border-mp-border-light/50 last:border-b-0 hover:bg-mp-bg-warm/30 transition-colors"
                                        >
                                            <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-mp-primary/10 text-mp-primary text-xs font-bold shrink-0">
                                                {episode.sort_order}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-mp-text truncate">
                                                    {episode.title}
                                                </p>
                                                <div className="flex items-center gap-1 text-xs text-mp-text-muted mt-0.5">
                                                    <Eye className="h-3 w-3" />
                                                    {episode.pv_count.toLocaleString()} PV
                                                </div>
                                            </div>
                                            <Link href={`/dashboard/episodes/${episode.id}/edit`}>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="gap-1.5 text-mp-text-muted hover:text-mp-primary"
                                                >
                                                    <PenLine className="h-3.5 w-3.5" />
                                                    編集
                                                </Button>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            ) : (
                /* No work yet */
                <Card className="border-mp-border-light shadow-sm">
                    <CardContent className="py-16 text-center">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-mp-primary/10 to-mp-sub/30">
                            <Crown className="h-8 w-8 text-mp-primary" />
                        </div>
                        <h2 className="text-xl font-bold text-mp-text mb-2">
                            最高傑作を登録しましょう
                        </h2>
                        <p className="text-sm text-mp-text-muted mb-6 max-w-md mx-auto">
                            あなたの人生を代表する作品を、額縁に飾るように展示します。
                            まずは作品タイトルと紹介文を設定してください。
                        </p>
                        <Link href="/dashboard/work/edit">
                            <Button className="gap-2 bg-mp-primary hover:bg-mp-primary-light text-white shadow-md shadow-mp-primary/20 px-6">
                                <PenLine className="h-4 w-4" />
                                最高傑作を登録する
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
