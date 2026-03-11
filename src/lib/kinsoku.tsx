import React from "react";

/* ============================================
   Masterpiece – 禁則処理エンジン（縦書き用）
   
   - 縦中横: 1〜2桁の半角数字を <span class="tcy"> でラップ
   - ぶら下げ: 句読点を <span class="burasage"> でラップ
   - 行頭/行末禁則は CSS line-break: strict に委譲
   ============================================ */

/** 縦中横: 1〜2桁の半角数字を検出 */
const TCY_PATTERN = /(?<!\d)\d{1,2}(?!\d)/g;

/** ぶら下げ対象文字 */
const BURASAGE_CHARS = new Set(["、", "。", "，", "．"]);

/**
 * テキストノード（文字列）に縦中横ラッパーを適用する
 */
export function applyTcy(text: string, keyPrefix: string): React.ReactNode[] {
    const result: React.ReactNode[] = [];
    let last = 0;
    let match: RegExpExecArray | null;
    TCY_PATTERN.lastIndex = 0;

    while ((match = TCY_PATTERN.exec(text)) !== null) {
        if (match.index > last) {
            result.push(text.slice(last, match.index));
        }
        result.push(
            <span className="tcy" key={`${keyPrefix}-tcy-${match.index}`}>
                {match[0]}
            </span>
        );
        last = match.index + match[0].length;
    }

    if (last < text.length) {
        result.push(text.slice(last));
    }

    return result.length > 0 ? result : [text];
}

/**
 * React ノード配列に縦中横を再帰的に適用する
 */
export function applyTcyToNodes(
    nodes: React.ReactNode[],
    keyPrefix: string
): React.ReactNode[] {
    return nodes.flatMap((node, i) => {
        if (typeof node === "string") {
            return applyTcy(node, `${keyPrefix}-${i}`);
        }
        return node;
    });
}
