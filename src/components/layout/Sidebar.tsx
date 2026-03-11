"use client";

import { FeedPanel } from "@/components/feed/FeedPanel";

export function Sidebar() {
    return (
        <aside className="hidden lg:block lg:w-80 xl:w-96 shrink-0">
            <div className="sticky top-20 space-y-4">
                <FeedPanel />
            </div>
        </aside>
    );
}
