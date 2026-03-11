"use client";

import { useEffect, useState } from "react";

const INTERVAL_MS = 300_000; // 5 minutes

export function UpdateIndicator() {
    const [remaining, setRemaining] = useState(INTERVAL_MS);

    useEffect(() => {
        const start = Date.now();
        const timer = setInterval(() => {
            const elapsed = (Date.now() - start) % INTERVAL_MS;
            setRemaining(INTERVAL_MS - elapsed);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const pct = (remaining / INTERVAL_MS) * 100;
    const mins = Math.ceil(remaining / 60_000);

    return (
        <div className="relative h-5 flex items-center px-2 bg-[#FFFBF2]">
            <div
                className="absolute left-0 top-0 h-[3px] bg-mp-primary/60 transition-[width] duration-1000 ease-linear"
                style={{ width: `${pct}%` }}
            />
            <span className="ml-auto text-[10px] text-mp-text-muted">
                次回 {mins}分
            </span>
        </div>
    );
}
