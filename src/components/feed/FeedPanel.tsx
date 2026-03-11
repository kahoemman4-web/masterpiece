"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TimelineFeed } from "./TimelineFeed";
import { RankingFeed } from "./RankingFeed";
import { Activity, Trophy } from "lucide-react";

export function FeedPanel() {
    return (
        <div className="rounded-xl border border-mp-border-light bg-card shadow-sm overflow-hidden">
            <Tabs defaultValue="timeline" className="w-full">
                <TabsList className="w-full grid grid-cols-2 bg-mp-bg-warm rounded-none border-b border-mp-border-light h-11">
                    <TabsTrigger
                        value="timeline"
                        className="gap-1.5 text-sm data-[state=active]:bg-mp-primary data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg mx-1 my-1 transition-all"
                    >
                        <Activity className="h-3.5 w-3.5" />
                        タイムライン
                    </TabsTrigger>
                    <TabsTrigger
                        value="ranking"
                        className="gap-1.5 text-sm data-[state=active]:bg-mp-primary data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg mx-1 my-1 transition-all"
                    >
                        <Trophy className="h-3.5 w-3.5" />
                        ランキング
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="timeline" className="mt-0">
                    <TimelineFeed />
                </TabsContent>
                <TabsContent value="ranking" className="mt-0">
                    <RankingFeed />
                </TabsContent>
            </Tabs>
        </div>
    );
}
