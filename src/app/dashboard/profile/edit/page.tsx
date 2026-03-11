"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Camera,
    Loader2,
    Save,
    ArrowLeft,
    User,
    AtSign,
    FileText,
} from "lucide-react";
import { toast } from "sonner";

import type { Profile } from "@/types";

const profileSchema = z.object({
    username: z
        .string()
        .min(3, "ユーザー名は3文字以上必要です")
        .max(30, "ユーザー名は30文字以内で入力してください")
        .regex(
            /^[a-zA-Z0-9_-]+$/,
            "英数字、ハイフン、アンダースコアのみ使用できます"
        ),
    displayName: z
        .string()
        .min(1, "表示名を入力してください")
        .max(50, "表示名は50文字以内で入力してください"),
    bio: z.string().max(500, "自己紹介は500文字以内で入力してください"),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ProfileEditPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const supabase = createClient();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isDirty },
    } = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
    });

    useEffect(() => {
        const loadProfile = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser();
            if (!user) {
                router.push("/auth/login");
                return;
            }

            const { data } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (data) {
                const p = data as Profile;
                setProfile(p);
                setAvatarPreview(p.avatar_url);
                reset({
                    username: p.username,
                    displayName: p.display_name,
                    bio: p.bio ?? "",
                });
            }
            setLoading(false);
        };

        loadProfile();
    }, []);

    const handleAvatarUpload = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];
        if (!file || !profile) return;

        if (!file.type.startsWith("image/")) {
            toast.error("画像ファイルを選択してください");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("画像サイズは2MB以内にしてください");
            return;
        }

        setUploadingAvatar(true);

        const ext = file.name.split(".").pop();
        const filePath = `${profile.id}/avatar.${ext}`;

        const { error: uploadError } = await supabase.storage
            .from("avatars")
            .upload(filePath, file, { upsert: true });

        if (uploadError) {
            toast.error("アイコンのアップロードに失敗しました", {
                description: uploadError.message,
            });
            setUploadingAvatar(false);
            return;
        }

        const {
            data: { publicUrl },
        } = supabase.storage.from("avatars").getPublicUrl(filePath);

        // Add cache buster to URL
        const avatarUrl = `${publicUrl}?t=${Date.now()}`;

        const { error: updateError } = await supabase
            .from("profiles")
            .update({ avatar_url: avatarUrl })
            .eq("id", profile.id);

        if (updateError) {
            toast.error("プロフィールの更新に失敗しました");
        } else {
            setAvatarPreview(avatarUrl);
            setProfile({ ...profile, avatar_url: avatarUrl });
            toast.success("アイコンを更新しました");
        }
        setUploadingAvatar(false);
    };

    const onSubmit = async (data: ProfileForm) => {
        if (!profile) return;
        setSaving(true);

        // Check username uniqueness if changed
        if (data.username !== profile.username) {
            const { data: existing } = await supabase
                .from("profiles")
                .select("id")
                .eq("username", data.username)
                .neq("id", profile.id)
                .single();

            if (existing) {
                toast.error("このユーザー名はすでに使用されています");
                setSaving(false);
                return;
            }
        }

        const { error } = await supabase
            .from("profiles")
            .update({
                username: data.username,
                display_name: data.displayName,
                bio: data.bio,
            })
            .eq("id", profile.id);

        setSaving(false);

        if (error) {
            toast.error("プロフィールの更新に失敗しました", {
                description: error.message,
            });
            return;
        }

        const updatedProfile = {
            ...profile,
            username: data.username,
            display_name: data.displayName,
            bio: data.bio,
        };

        setProfile(updatedProfile);

        // Notify Header component of profile update (no full reload needed)
        window.dispatchEvent(
            new CustomEvent("profile-updated", { detail: updatedProfile })
        );

        toast.success("プロフィールを更新しました");
        reset({
            username: data.username,
            displayName: data.displayName,
            bio: data.bio,
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-mp-primary" />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-8">
            <div
            >
                {/* Back button */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.back()}
                    className="mb-6 gap-2 text-mp-text-muted hover:text-mp-text"
                >
                    <ArrowLeft className="h-4 w-4" />
                    戻る
                </Button>

                <Card className="border-mp-border-light shadow-lg shadow-mp-primary/5">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <User className="h-5 w-5 text-mp-primary" />
                            プロフィール編集
                        </CardTitle>
                        <CardDescription>
                            あなたの情報を更新します
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        {/* Avatar section */}
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative group">
                                <Avatar className="h-24 w-24 ring-4 ring-mp-primary/20">
                                    <AvatarImage
                                        src={avatarPreview ?? undefined}
                                    />
                                    <AvatarFallback className="bg-gradient-to-br from-mp-primary to-mp-gold text-white text-2xl font-bold">
                                        {profile?.display_name?.[0] ?? "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    disabled={uploadingAvatar}
                                    className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                >
                                    {uploadingAvatar ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-white" />
                                    ) : (
                                        <Camera className="h-6 w-6 text-white" />
                                    )}
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleAvatarUpload}
                                    className="hidden"
                                />
                            </div>
                            <p className="text-xs text-mp-text-muted">
                                クリックしてアイコンを変更（2MB以内）
                            </p>
                        </div>

                        {/* Form */}
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-6"
                        >
                            <div className="space-y-2">
                                <Label
                                    htmlFor="username"
                                    className="flex items-center gap-1.5"
                                >
                                    <AtSign className="h-3.5 w-3.5 text-mp-text-muted" />
                                    ユーザー名（URL用）
                                </Label>
                                <Input
                                    id="username"
                                    placeholder="my_name"
                                    className="border-mp-border-light focus-visible:ring-mp-primary"
                                    {...register("username")}
                                />
                                {errors.username && (
                                    <p className="text-sm text-destructive">
                                        {errors.username.message}
                                    </p>
                                )}
                                <p className="text-xs text-mp-text-muted">
                                    あなたのページURL: /users/
                                    {profile?.username}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="displayName"
                                    className="flex items-center gap-1.5"
                                >
                                    <User className="h-3.5 w-3.5 text-mp-text-muted" />
                                    表示名
                                </Label>
                                <Input
                                    id="displayName"
                                    placeholder="山田太郎"
                                    className="border-mp-border-light focus-visible:ring-mp-primary"
                                    {...register("displayName")}
                                />
                                {errors.displayName && (
                                    <p className="text-sm text-destructive">
                                        {errors.displayName.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="bio"
                                    className="flex items-center gap-1.5"
                                >
                                    <FileText className="h-3.5 w-3.5 text-mp-text-muted" />
                                    自己紹介
                                </Label>
                                <Textarea
                                    id="bio"
                                    placeholder="あなたについて教えてください..."
                                    rows={5}
                                    className="border-mp-border-light focus-visible:ring-mp-primary resize-none"
                                    {...register("bio")}
                                />
                                {errors.bio && (
                                    <p className="text-sm text-destructive">
                                        {errors.bio.message}
                                    </p>
                                )}
                                <p className="text-xs text-mp-text-muted text-right">
                                    最大500文字
                                </p>
                            </div>

                            <Button
                                type="submit"
                                disabled={saving || !isDirty}
                                className="w-full gap-2 bg-mp-primary hover:bg-mp-primary-light text-white shadow-md shadow-mp-primary/20"
                            >
                                {saving ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}
                                保存する
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
