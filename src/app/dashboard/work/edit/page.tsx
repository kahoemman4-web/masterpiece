"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, Loader2, ArrowLeft, Upload, X } from "lucide-react";
import { toast } from "sonner";

import Link from "next/link";
import type { Work } from "@/types";
import Image from "next/image";

const workSchema = z.object({
    title: z.string().min(1, "タイトルは必須です").max(100, "100文字以内で入力してください"),
    description: z.string().max(2000, "2000文字以内で入力してください").optional(),
});

type WorkForm = z.infer<typeof workSchema>;

export default function WorkEditPage() {
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [existingWork, setExistingWork] = useState<Work | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const router = useRouter();
    const supabase = createClient();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<WorkForm>({
        resolver: zodResolver(workSchema),
    });

    useEffect(() => {
        const loadWork = async () => {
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
                const work = works[0] as Work;
                setExistingWork(work);
                reset({
                    title: work.title,
                    description: work.description ?? "",
                });
                if (work.cover_url) {
                    setCoverPreview(work.cover_url);
                }
            }
            setInitialLoading(false);
        };
        loadWork();
    }, []);

    const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setCoverFile(file);
            const url = URL.createObjectURL(file);
            setCoverPreview(url);
        }
    };

    const removeCover = () => {
        setCoverFile(null);
        setCoverPreview(null);
    };

    const onSubmit = async (data: WorkForm) => {
        setLoading(true);

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            toast.error("ログインが必要です");
            setLoading(false);
            return;
        }

        let cover_url = existingWork?.cover_url ?? null;

        // Upload cover image
        if (coverFile) {
            const ext = coverFile.name.split(".").pop();
            const workId = existingWork?.id ?? crypto.randomUUID();
            const filePath = `${user.id}/${workId}/cover.${ext}`;

            const { error: uploadError } = await supabase.storage
                .from("covers")
                .upload(filePath, coverFile, { upsert: true });

            if (uploadError) {
                toast.error("カバー画像のアップロードに失敗しました");
                setLoading(false);
                return;
            }

            const { data: urlData } = supabase.storage
                .from("covers")
                .getPublicUrl(filePath);
            cover_url = urlData.publicUrl;
        }

        if (existingWork) {
            // Update
            const { error } = await supabase
                .from("works")
                .update({
                    title: data.title,
                    description: data.description ?? "",
                    cover_url,
                })
                .eq("id", existingWork.id);

            if (error) {
                toast.error("更新に失敗しました", { description: error.message });
                setLoading(false);
                return;
            }
            toast.success("作品情報を更新しました");
        } else {
            // Create
            const { error } = await supabase.from("works").insert({
                user_id: user.id,
                title: data.title,
                description: data.description ?? "",
                cover_url,
            });

            if (error) {
                toast.error("登録に失敗しました", { description: error.message });
                setLoading(false);
                return;
            }
            toast.success("最高傑作を登録しました！");
        }

        setLoading(false);
        router.push("/dashboard");
        router.refresh();
    };

    if (initialLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-mp-primary" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
            <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm text-mp-text-muted hover:text-mp-text mb-6 transition-colors"
            >
                <ArrowLeft className="h-4 w-4" />
                ダッシュボードに戻る
            </Link>

            <div
            >
                <Card className="border-mp-border-light shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Crown className="h-5 w-5 text-mp-primary" />
                            {existingWork ? "作品情報を編集" : "最高傑作を登録"}
                        </CardTitle>
                        <CardDescription>
                            {existingWork
                                ? "作品の情報を変更できます"
                                : "あなたの人生を代表する作品を登録してください"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    作品タイトル <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    placeholder="あなたの最高傑作のタイトル"
                                    className="border-mp-border-light focus-visible:ring-mp-primary"
                                    {...register("title")}
                                />
                                {errors.title && (
                                    <p className="text-sm text-destructive">{errors.title.message}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">作品紹介文</Label>
                                <Textarea
                                    id="description"
                                    placeholder="作品の概要や読者へのメッセージ..."
                                    className="min-h-[120px] border-mp-border-light focus-visible:ring-mp-primary resize-y"
                                    {...register("description")}
                                />
                                {errors.description && (
                                    <p className="text-sm text-destructive">{errors.description.message}</p>
                                )}
                            </div>

                            {/* Cover image */}
                            <div className="space-y-2">
                                <Label>カバー画像</Label>
                                {coverPreview ? (
                                    <div className="relative rounded-xl overflow-hidden border border-mp-border-light">
                                        <img
                                            src={coverPreview}
                                            alt="カバー画像"
                                            className="w-full h-48 object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={removeCover}
                                            className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="flex flex-col items-center justify-center h-36 rounded-xl border-2 border-dashed border-mp-border-light bg-mp-bg-warm/30 cursor-pointer hover:border-mp-primary/30 hover:bg-mp-bg-warm/50 transition-all">
                                        <Upload className="h-6 w-6 text-mp-text-muted mb-2" />
                                        <span className="text-sm text-mp-text-muted">
                                            クリックして画像を選択
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleCoverChange}
                                        />
                                    </label>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-mp-primary hover:bg-mp-primary-light text-white shadow-md shadow-mp-primary/20"
                            >
                                {loading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : existingWork ? (
                                    "変更を保存"
                                ) : (
                                    "最高傑作を登録"
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
