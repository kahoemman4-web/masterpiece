"use client";

import { useState, useEffect } from "react";

export type WritingMode = "horizontal" | "vertical";

export function useWritingMode() {
    const [mode, setMode] = useState<WritingMode>("horizontal");

    // Read from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem("writingMode") as WritingMode | null;
        if (stored === "vertical") {
            setMode("vertical");
        }
    }, []);

    const toggle = () => {
        const next: WritingMode =
            mode === "horizontal" ? "vertical" : "horizontal";
        setMode(next);
        localStorage.setItem("writingMode", next);
    };

    return {
        mode,
        toggle,
        isVertical: mode === "vertical",
    };
}
