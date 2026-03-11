"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
    Undo2,
    Redo2,
    Save,
    Loader2,
    Type,
} from "lucide-react";

interface EditorToolbarProps {
    textareaRef: React.RefObject<HTMLTextAreaElement | null>;
    onBodyChange: (value: string) => void;
    body: string;
    onRubyOpen: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    onSave: () => void;
    saving: boolean;
    saved: boolean;
}

/** テキストエリアの選択範囲にテキストを操作するヘルパー */
function insertAtCursor(
    textarea: HTMLTextAreaElement,
    before: string,
    after: string,
    onBodyChange: (v: string) => void
) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.slice(start, end);
    const text = textarea.value;

    const newText =
        text.slice(0, start) + before + selected + after + text.slice(end);
    onBodyChange(newText);

    // Restore cursor position
    requestAnimationFrame(() => {
        textarea.focus();
        const cursorPos = selected
            ? start + before.length + selected.length + after.length
            : start + before.length;
        textarea.setSelectionRange(cursorPos, cursorPos);
    });
}

function insertText(
    textarea: HTMLTextAreaElement,
    text: string,
    onBodyChange: (v: string) => void
) {
    const start = textarea.selectionStart;
    const body = textarea.value;
    const newText = body.slice(0, start) + text + body.slice(start);
    onBodyChange(newText);

    requestAnimationFrame(() => {
        textarea.focus();
        const pos = start + text.length;
        textarea.setSelectionRange(pos, pos);
    });
}

export function EditorToolbar({
    textareaRef,
    onBodyChange,
    body,
    onRubyOpen,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    onSave,
    saving,
    saved,
}: EditorToolbarProps) {
    const ta = textareaRef.current;

    const handleKakko = () => {
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        if (start !== end) {
            insertAtCursor(ta, "「", "」", onBodyChange);
        } else {
            const text = ta.value;
            const newText = text.slice(0, start) + "「」" + text.slice(start);
            onBodyChange(newText);
            requestAnimationFrame(() => {
                ta.focus();
                ta.setSelectionRange(start + 1, start + 1);
            });
        }
    };

    const handleSanten = () => {
        if (!ta) return;
        insertText(ta, "……", onBodyChange);
    };

    const handleDash = () => {
        if (!ta) return;
        insertText(ta, "――", onBodyChange);
    };

    const handleIndent = () => {
        if (!ta) return;
        insertText(ta, "　", onBodyChange);
    };

    const handleNakaten = () => {
        if (!ta) return;
        insertText(ta, "・", onBodyChange);
    };

    const handleBold = () => {
        if (!ta) return;
        insertAtCursor(ta, "**", "**", onBodyChange);
    };

    const handleItalic = () => {
        if (!ta) return;
        insertAtCursor(ta, "*", "*", onBodyChange);
    };

    const handleBouten = () => {
        if (!ta) return;
        insertAtCursor(ta, "《《", "》》", onBodyChange);
    };

    const handleHeading = () => {
        if (!ta) return;
        const start = ta.selectionStart;
        const text = ta.value;

        // Find current line boundaries
        const lineStart = text.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = text.indexOf("\n", start);
        const actualEnd = lineEnd < 0 ? text.length : lineEnd;
        const line = text.slice(lineStart, actualEnd);

        // Toggle heading
        let newLine: string;
        if (line.startsWith("【") && line.endsWith("】")) {
            newLine = line.slice(1, -1);
        } else {
            newLine = `【${line}】`;
        }

        const newText = text.slice(0, lineStart) + newLine + text.slice(actualEnd);
        onBodyChange(newText);

        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(
                lineStart + newLine.length,
                lineStart + newLine.length
            );
        });
    };

    const btnClass =
        "h-9 px-2.5 text-xs font-bold text-white/90 hover:text-white hover:bg-white/15 rounded-md transition-colors";
    const btnDisabled = "opacity-40 cursor-not-allowed";

    return (
        <div
            className="flex items-center gap-0.5 px-3 h-14 overflow-x-auto"
            style={{
                background: "linear-gradient(135deg, #F5A623, #E8920A)",
            }}
        >
            {/* Group 1: Novel symbols */}
            <button
                type="button"
                onClick={handleKakko}
                className={btnClass}
                title="鉤括弧"
            >
                「」
            </button>
            <button
                type="button"
                onClick={handleSanten}
                className={btnClass}
                title="三点リーダー"
            >
                ……
            </button>
            <button
                type="button"
                onClick={handleDash}
                className={btnClass}
                title="ダッシュ"
            >
                ――
            </button>
            <button
                type="button"
                onClick={handleIndent}
                className={btnClass}
                title="字下げ"
            >
                ＿
            </button>
            <button
                type="button"
                onClick={handleNakaten}
                className={btnClass}
                title="中点"
            >
                ・
            </button>

            <div className="w-px h-6 bg-white/20 mx-1" />

            {/* Group 2: Decorations */}
            <button
                type="button"
                onClick={onRubyOpen}
                className={btnClass}
                title="ルビ挿入"
            >
                ルビ
            </button>
            <button
                type="button"
                onClick={handleBold}
                className={btnClass}
                title="太字"
            >
                <span className="font-bold">B</span>
            </button>
            <button
                type="button"
                onClick={handleItalic}
                className={btnClass}
                title="イタリック"
            >
                <span className="italic">T</span>
            </button>
            <button
                type="button"
                onClick={handleBouten}
                className={btnClass}
                title="傍点"
            >
                傍点
            </button>
            <button
                type="button"
                onClick={handleHeading}
                className={btnClass}
                title="見出しトグル"
            >
                <Type className="h-3.5 w-3.5" />
            </button>

            <div className="w-px h-6 bg-white/20 mx-1" />

            {/* Group 3: Operations */}
            <button
                type="button"
                onClick={onUndo}
                className={`${btnClass} ${!canUndo ? btnDisabled : ""}`}
                disabled={!canUndo}
                title="元に戻す (⌘Z)"
            >
                <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
                type="button"
                onClick={onRedo}
                className={`${btnClass} ${!canRedo ? btnDisabled : ""}`}
                disabled={!canRedo}
                title="やり直す (⌘⇧Z)"
            >
                <Redo2 className="h-3.5 w-3.5" />
            </button>

            {/* Right: Save */}
            <div className="ml-auto flex items-center gap-2">
                <Button
                    type="button"
                    onClick={onSave}
                    disabled={saving}
                    size="sm"
                    className="bg-white/20 hover:bg-white/30 text-white border-0 gap-1.5 font-bold"
                >
                    {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Save className="h-3.5 w-3.5" />
                    )}
                    {saved ? "保存済み ✓" : "保存"}
                </Button>
            </div>
        </div>
    );
}
