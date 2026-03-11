"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export function PvCounter({ workId }: { workId: string }) {
    const supabase = createClient();

    useEffect(() => {
        supabase.rpc("increment_work_pv", { work_id: workId });
    }, [workId]);

    return null;
}
