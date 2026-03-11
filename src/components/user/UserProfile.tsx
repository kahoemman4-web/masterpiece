"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown, Eye } from "lucide-react";
import type { Profile, Work } from "@/types";


interface UserProfileProps {
    profile: Profile;
    work: Work | null;
}

export function UserProfile({ profile, work }: UserProfileProps) {
    return (
        <div
            className="mb-8"
        >
            {/* Profile header */}
            <div className="flex items-start gap-5 mb-8">
                <Avatar className="h-20 w-20 ring-4 ring-mp-primary/20 shadow-lg">
                    <AvatarImage src={profile.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-mp-primary to-mp-gold text-white text-2xl font-bold">
                        {profile.display_name?.[0] ?? "U"}
                    </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0 pt-1">
                    <h1 className="text-2xl sm:text-3xl font-bold text-mp-text truncate">
                        {profile.display_name}
                    </h1>
                    <p className="text-sm text-mp-text-muted mt-0.5">
                        @{profile.username}
                    </p>
                    {profile.bio && (
                        <p className="text-sm text-mp-text-muted mt-3 leading-relaxed max-w-lg">
                            {profile.bio}
                        </p>
                    )}
                </div>
            </div>

            {/* Work card */}
            {work ? (
                <div
                    className="relative rounded-2xl border-2 border-mp-primary/30 bg-gradient-to-br from-card to-mp-bg-warm p-6 shadow-md"
                >
                    <div className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-mp-primary px-3 py-1 text-xs font-semibold text-white shadow-sm">
                        <Crown className="h-3 w-3" />
                        最高傑作
                    </div>
                    <div className="mt-2">
                        <h2 className="text-xl sm:text-2xl font-bold text-mp-text">
                            {work.title}
                        </h2>
                        {work.description && (
                            <p className="text-sm text-mp-text-muted mt-2 leading-relaxed">
                                {work.description}
                            </p>
                        )}
                        <div className="flex items-center gap-1.5 mt-4 text-sm text-mp-text-muted">
                            <Eye className="h-4 w-4" />
                            {work.pv_count.toLocaleString()} PV
                        </div>
                    </div>
                </div>
            ) : (
                <div className="rounded-2xl border-2 border-dashed border-mp-border-light bg-mp-bg-warm/50 p-10 text-center">
                    <Crown className="h-12 w-12 text-mp-text-muted/30 mx-auto mb-3" />
                    <p className="text-mp-text-muted text-sm">
                        まだ最高傑作は登録されていません
                    </p>
                </div>
            )}
        </div>
    );
}
