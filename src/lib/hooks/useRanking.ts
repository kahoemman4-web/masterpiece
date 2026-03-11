import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { WorkWithProfile } from "@/types";

export function useRanking() {
    const supabase = createClient();

    return useQuery({
        queryKey: ["ranking"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("works")
                .select(
                    `
          *,
          profiles:user_id (username, display_name, avatar_url)
        `
                )
                .order("pv_count", { ascending: false })
                .limit(20);

            if (error) throw error;
            return data as unknown as WorkWithProfile[];
        },
        refetchInterval: 300_000,
    });
}
