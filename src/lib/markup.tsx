import React from "react";

/* ============================================
   Masterpiece – 本文マークアップパーサー
   
   小説特有の記法をReact要素に変換する。
   - 見出し: 【見出し文字】
   - ルビ:  ｜親文字《ルビ》
   - 傍点:  《《強調テキスト》》
   - 太字:  **テキスト**
   - イタリック: *テキスト*
   - 画像:  [画像：ファイル名　キャプション]
   - 空行:  段落区切り
   ============================================ */

/**
 * インラインマークアップを処理し React ノード配列を返す
 */
function parseInline(text: string): React.ReactNode[] {
    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    let key = 0;

    while (cursor < text.length) {
        // 各記法の最初の出現位置を探す
        const boutenIdx = text.indexOf("《《", cursor);
        const rubyIdx = text.indexOf("｜", cursor);
        const boldIdx = text.indexOf("**", cursor);
        // イタリック: * だが ** ではないもの
        let italicIdx = -1;
        {
            let search = cursor;
            while (search < text.length) {
                const pos = text.indexOf("*", search);
                if (pos < 0) break;
                if (text[pos + 1] !== "*" && (pos === 0 || text[pos - 1] !== "*")) {
                    italicIdx = pos;
                    break;
                }
                search = pos + 1;
            }
        }

        // 最も早い位置のマッチを選ぶ
        type MatchType = "bouten" | "ruby" | "bold" | "italic";
        let nextIdx = text.length;
        let matchType: MatchType | null = null;

        const candidates: [number, MatchType][] = [];
        if (boutenIdx >= 0) candidates.push([boutenIdx, "bouten"]);
        if (rubyIdx >= 0) candidates.push([rubyIdx, "ruby"]);
        if (boldIdx >= 0) candidates.push([boldIdx, "bold"]);
        if (italicIdx >= 0) candidates.push([italicIdx, "italic"]);

        for (const [idx, type] of candidates) {
            if (idx < nextIdx) {
                nextIdx = idx;
                matchType = type;
            }
        }

        if (matchType === null) {
            nodes.push(text.slice(cursor));
            break;
        }

        // マッチ前のテキストを追加
        if (nextIdx > cursor) {
            nodes.push(text.slice(cursor, nextIdx));
        }

        if (matchType === "bouten") {
            const endIdx = text.indexOf("》》", boutenIdx + 2);
            if (endIdx < 0) {
                nodes.push(text.slice(boutenIdx));
                cursor = text.length;
                break;
            }
            const inner = text.slice(boutenIdx + 2, endIdx);
            nodes.push(
                <span
                    key={key++}
                    style={{
                        textEmphasis: "filled circle",
                        WebkitTextEmphasis: "filled circle",
                    }}
                >
                    {inner}
                </span>
            );
            cursor = endIdx + 2;
        } else if (matchType === "bold") {
            const endIdx = text.indexOf("**", boldIdx + 2);
            if (endIdx < 0) {
                nodes.push(text.slice(boldIdx));
                cursor = text.length;
                break;
            }
            const inner = text.slice(boldIdx + 2, endIdx);
            nodes.push(
                <strong key={key++}>{inner}</strong>
            );
            cursor = endIdx + 2;
        } else if (matchType === "italic") {
            const endIdx = text.indexOf("*", italicIdx + 1);
            if (endIdx < 0 || text[endIdx + 1] === "*") {
                nodes.push(text.slice(italicIdx));
                cursor = text.length;
                break;
            }
            const inner = text.slice(italicIdx + 1, endIdx);
            nodes.push(
                <em key={key++}>{inner}</em>
            );
            cursor = endIdx + 1;
        } else {
            // Ruby: ｜親文字《ルビ》
            const rubyStart = text.indexOf("《", rubyIdx + 1);
            const rubyEnd = text.indexOf("》", rubyStart + 1);
            if (rubyStart < 0 || rubyEnd < 0) {
                nodes.push(text.slice(rubyIdx));
                cursor = text.length;
                break;
            }
            if (text[rubyStart + 1] === "《") {
                nodes.push("｜");
                cursor = rubyIdx + 1;
                continue;
            }
            const base = text.slice(rubyIdx + 1, rubyStart);
            const ruby = text.slice(rubyStart + 1, rubyEnd);
            nodes.push(
                <ruby key={key++}>
                    {base}
                    <rt style={{ fontSize: "0.6em" }}>{ruby}</rt>
                </ruby>
            );
            cursor = rubyEnd + 1;
        }
    }

    return nodes;
}

/**
 * 本文テキストを行単位で処理し React 要素の配列を返す
 */
export function parseMarkup(text: string): React.ReactNode[] {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // 空行 → 段落区切り
        if (line.trim() === "") {
            elements.push(
                <div key={`s-${i}`} style={{ height: "0.8em" }} />
            );
            continue;
        }

        // 見出し: 【見出し文字】
        const headingMatch = line.match(/^【(.+)】$/);
        if (headingMatch) {
            elements.push(
                <h3
                    key={`h-${i}`}
                    className="text-[17px] font-bold my-6 pl-3 border-l-[3px] border-mp-primary"
                >
                    {headingMatch[1]}
                </h3>
            );
            continue;
        }

        // 画像: [画像：ファイル名　キャプション]
        const imageMatch = line.match(/^\[画像[：:](.+?)[　\s](.+?)\]$/);
        if (imageMatch) {
            elements.push(
                <figure key={`img-${i}`} className="my-6 text-center">
                    <img
                        src={imageMatch[1]}
                        alt={imageMatch[2]}
                        className="max-w-full mx-auto rounded-lg"
                    />
                    <figcaption className="text-xs text-mp-text-muted mt-2">
                        {imageMatch[2]}
                    </figcaption>
                </figure>
            );
            continue;
        }

        // 通常行 → <p> でラップ、インラインマークアップを処理
        elements.push(
            <p
                key={`p-${i}`}
                className="text-base sm:text-[17px] text-mp-text leading-[2.2] mb-[0.1em] tracking-wide"
            >
                {parseInline(line)}
            </p>
        );
    }

    return elements;
}

/**
 * マークアップ付きテキストをプレーンテキストに変換(PDF等用)
 */
export function markupToPlainText(text: string): string {
    return text
        .replace(/《《(.+?)》》/g, "$1")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*(.+?)\*/g, "$1")
        .replace(/｜(.+?)《(.+?)》/g, "$1（$2）")
        .replace(/^【(.+)】$/gm, "$1")
        .replace(/^\[画像[：:](.+?)[　\s](.+?)\]$/gm, "[$2]");
}
