"use client";

import { parseMarkup } from "@/lib/markup";
import { applyTcyToNodes } from "@/lib/kinsoku";
import { useWritingMode } from "@/lib/hooks/useWritingMode";
import React from "react";

interface EpisodeReaderProps {
    body: string;
}

/**
 * 再帰的に React ノードツリーの全テキストに縦中横を適用
 */
function processForVertical(
    nodes: React.ReactNode[],
    prefix: string
): React.ReactNode[] {
    return nodes.flatMap((node, i) => {
        if (typeof node === "string") {
            // テキストノード → 縦中横適用
            return applyTcyToNodes([node], `${prefix}-${i}`);
        }
        if (React.isValidElement(node)) {
            const el = node as React.ReactElement<{ children?: React.ReactNode }>;
            const children = el.props.children;
            if (children) {
                const childArray = React.Children.toArray(children);
                const processed = processForVertical(
                    childArray,
                    `${prefix}-${i}`
                );
                return [React.cloneElement(el, {}, ...processed)];
            }
        }
        return [node];
    });
}

export function EpisodeReader({ body }: EpisodeReaderProps) {
    const { isVertical, toggle } = useWritingMode();
    const parsed = parseMarkup(body);

    // 縦書き時は縦中横を適用
    const content = isVertical
        ? processForVertical(parsed, "v")
        : parsed;

    return (
        <div className="relative mb-12">
            {/* Toggle button */}
            <button
                onClick={toggle}
                className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-mp-primary text-mp-primary text-xs font-bold hover:bg-mp-primary hover:text-white transition-colors"
                title={isVertical ? "横書きに切替" : "縦書きに切替"}
            >
                {isVertical ? (
                    <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                        横
                    </>
                ) : (
                    <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="6" y1="3" x2="6" y2="21" /><line x1="12" y1="3" x2="12" y2="21" /><line x1="18" y1="3" x2="18" y2="21" />
                        </svg>
                        縦
                    </>
                )}
            </button>

            {/* Reader body */}
            {isVertical ? (
                <article
                    className="tategumi reader-body bg-white border border-[#E5E7EB] rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
                >
                    {content}
                </article>
            ) : (
                <article
                    className="reader-body bg-white border border-[#E5E7EB] rounded-xl p-7 sm:p-9 shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
                    style={{
                        fontFamily:
                            "'Hiragino Mincho ProN', 'Noto Serif JP', serif",
                        fontSize: "16px",
                        lineHeight: 2.2,
                        color: "#1A1A1A",
                    }}
                >
                    {content}
                </article>
            )}
        </div>
    );
}
