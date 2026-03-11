"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown, LogIn, LogOut, LayoutDashboard, User } from "lucide-react";
import type { Profile } from "@/types";

const supabase = createClient();

export function Header() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchProfile = useCallback(async (userId: string) => {
        const { data } = await supabase
            .from("profiles")
            .select("id, username, display_name, avatar_url")
            .eq("id", userId)
            .single();
        return data as Profile | null;
    }, []);

    useEffect(() => {
        let cancelled = false;

        // Initial load - use getUser for server-verified auth
        const init = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (cancelled) return;
                if (user) {
                    const p = await fetchProfile(user.id);
                    if (!cancelled) setProfile(p);
                }
            } catch {
                // Auth check failed silently
            }
            if (!cancelled) setLoading(false);
        };
        init();

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (cancelled) return;
            if (event === "SIGNED_IN" && session?.user) {
                const p = await fetchProfile(session.user.id);
                if (!cancelled) setProfile(p);
                if (!cancelled) setLoading(false);
            } else if (event === "SIGNED_OUT") {
                if (!cancelled) {
                    setProfile(null);
                    setLoading(false);
                }
            }
        });

        // Safety timeout - never stay loading more than 3 seconds
        const timeout = setTimeout(() => {
            if (!cancelled) setLoading(false);
        }, 8000);

        return () => {
            cancelled = true;
            subscription.unsubscribe();
            clearTimeout(timeout);
        };
    }, [fetchProfile]);

    // Listen for custom profile update events (from profile edit page)
    useEffect(() => {
        const handleProfileUpdate = (e: CustomEvent<Profile>) => {
            setProfile(e.detail);
        };
        window.addEventListener(
            "profile-updated",
            handleProfileUpdate as EventListener
        );
        return () => {
            window.removeEventListener(
                "profile-updated",
                handleProfileUpdate as EventListener
            );
        };
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setProfile(null);
        router.push("/");
        router.refresh();
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-mp-border-light bg-mp-bg/80 backdrop-blur-md">
            <div className="mx-auto flex h-11 max-w-7xl items-center justify-between px-4 sm:px-6">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <Crown className="h-6 w-6 text-mp-primary transition-transform group-hover:rotate-12" />
                    <span className="text-xl font-bold tracking-tight gold-shimmer">
                        Masterpiece
                    </span>
                </Link>

                {/* Navigation */}
                <nav className="flex items-center gap-2">
                    {loading ? (
                        <div className="h-9 w-20 animate-pulse rounded-lg bg-muted" />
                    ) : profile ? (
                        <>
                            <Link href={`/users/${profile.username}`}>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2 text-mp-text-muted hover:text-mp-text hover:bg-mp-sub/30"
                                >
                                    <User className="h-4 w-4" />
                                    <span className="hidden sm:inline">マイページ</span>
                                </Button>
                            </Link>
                            <Link href="/dashboard">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2 text-mp-text-muted hover:text-mp-text hover:bg-mp-sub/30"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span className="hidden sm:inline">ダッシュボード</span>
                                </Button>
                            </Link>
                            <div className="mx-2 h-6 w-px bg-mp-border-light" />
                            <Link href="/dashboard/profile/edit" className="flex items-center gap-2 group/avatar cursor-pointer">
                                <Avatar className="h-8 w-8 ring-2 ring-mp-primary/20 group-hover/avatar:ring-mp-primary/50 transition-all">
                                    <AvatarImage src={profile.avatar_url ?? undefined} />
                                    <AvatarFallback className="bg-mp-sub text-mp-text text-xs font-semibold">
                                        {profile.display_name?.[0] ?? "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="hidden text-sm font-medium sm:inline group-hover/avatar:text-mp-primary transition-colors">
                                    {profile.display_name}
                                </span>
                            </Link>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleSignOut}
                                className="text-mp-text-muted hover:text-red-500 hover:bg-red-50"
                            >
                                <LogOut className="h-4 w-4" />
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link href="/auth/login">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2 text-mp-text-muted hover:text-mp-text"
                                >
                                    <LogIn className="h-4 w-4" />
                                    ログイン
                                </Button>
                            </Link>
                            <Link href="/auth/register">
                                <Button
                                    size="sm"
                                    className="gap-2 bg-mp-primary hover:bg-mp-primary-light text-white shadow-md shadow-mp-primary/20"
                                >
                                    新規登録
                                </Button>
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
