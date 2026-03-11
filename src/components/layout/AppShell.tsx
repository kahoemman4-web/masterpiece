"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FeedSidebar } from "@/components/feed/FeedSidebar";

interface AppShellProps {
    children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
    const pathname = usePathname();

    // Scroll to top on page navigation
    useEffect(() => {
        document.getElementById("main-scroll")?.scrollTo({ top: 0 });
    }, [pathname]);

    return (
        <div className="flex w-full">
            {/* Main content area */}
            <main
                id="main-scroll"
                className="flex-1 min-w-0 min-h-[calc(100vh-44px)] overflow-y-auto px-4 sm:px-6 max-w-5xl mx-auto"
            >
                {children}
            </main>

            {/* Feed sidebar - hidden on small screens */}
            <aside className="hidden lg:block w-80 shrink-0 border-l border-mp-border-light bg-white">
                <div className="sticky top-[44px] h-[calc(100vh-44px)] overflow-hidden">
                    <FeedSidebar />
                </div>
            </aside>
        </div>
    );
}
