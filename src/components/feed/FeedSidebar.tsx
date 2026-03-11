"use client";

import { useState } from "react";
import { TimelineFeed } from "./TimelineFeed";
import { RankingFeed } from "./RankingFeed";
import { UpdateIndicator } from "./UpdateIndicator";

type Tab = "timeline" | "ranking";

export function FeedSidebar() {
    const [activeTab, setActiveTab] = useState<Tab>("timeline");

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Tab header */}
            <div className="flex border-b-2 border-mp-primary">
                <button
                    onClick={() => setActiveTab("timeline")}
                    className={`flex-1 py-2 text-xs font-bold text-center transition-colors ${activeTab === "timeline"
                            ? "bg-mp-primary text-white"
                            : "bg-[#FEF3C7] text-[#C47F00] hover:bg-[#FDE68A]"
                        }`}
                >
                    Timeline
                </button>
                <button
                    onClick={() => setActiveTab("ranking")}
                    className={`flex-1 py-2 text-xs font-bold text-center transition-colors ${activeTab === "ranking"
                            ? "bg-mp-primary text-white"
                            : "bg-[#FEF3C7] text-[#C47F00] hover:bg-[#FDE68A]"
                        }`}
                >
                    Ranking
                </button>
            </div>

            {/* Update indicator (Timeline only) */}
            {activeTab === "timeline" && <UpdateIndicator />}

            {/* Feed content */}
            <div className="flex-1 overflow-y-auto">
                {activeTab === "timeline" ? <TimelineFeed /> : <RankingFeed />}
            </div>
        </div>
    );
}
