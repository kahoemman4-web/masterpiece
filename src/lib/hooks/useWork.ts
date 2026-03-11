import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { Work } from "@/types";

export function useWork(userId?: string) {
    const supabase = createClient();

    return useQuery({
        queryKey: ["work", userId],
        queryFn: async () => {
            if (!userId) return null;
            const { data, error } = await supabase
                .from("works")
                .select("*")
                .eq("user_id", userId)
                .single();

            if (error) return null;
            return data as Work;
        },
        enabled: !!userId,
    });
}
