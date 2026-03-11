import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { TimelineEventWithProfile } from "@/types";

export function useTimeline() {
    const supabase = createClient();

    return useQuery({
        queryKey: ["timeline"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("timeline_events")
                .select(
                    `
          *,
          profiles:user_id (username, display_name, avatar_url),
          works:work_id (title)
        `
                )
                .order("created_at", { ascending: false })
                .limit(30);

            if (error) throw error;
            return data as unknown as TimelineEventWithProfile[];
        },
        refetchInterval: 300_000,
    });
}
