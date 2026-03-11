"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export function EpisodePvCounter({ episodeId }: { episodeId: string }) {
    const supabase = createClient();

    useEffect(() => {
        supabase.rpc("increment_episode_pv", { episode_id: episodeId });
    }, [episodeId]);

    return null;
}
