"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useUndoRedo } from "@/lib/hooks/useUndoRedo";
import { EditorToolbar } from "./EditorToolbar";
import { RubyModal } from "./RubyModal";
import { Pencil } from "lucide-react";

interface EpisodeEditorProps {
    episodeId: string;
    initialTitle: string;
    initialBody: string;
    sortOrder: number;
    workTitle: string;
    onSave: (title: string, body: string) => Promise<void>;
}

export function EpisodeEditor({
    episodeId,
    initialTitle,
    initialBody,
    sortOrder,
    workTitle,
    onSave,
}: EpisodeEditorProps) {
    const [title, setTitle] = useState(initialTitle);
    const [editingTitle, setEditingTitle] = useState(false);
    const {
        value: body,
        set: setBody,
        undo,
        redo,
        reset: resetBody,
        canUndo,
        canRedo,
    } = useUndoRedo(initialBody);

    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [rubyOpen, setRubyOpen] = useState(false);
    const [rubySelection, setRubySelection] = useState({ text: "", start: 0, end: 0 });

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const titleInputRef = useRef<HTMLInputElement>(null);

    // Wrap setBody to preserve scroll position
    const setBodyKeepScroll = useCallback(
        (newBody: string) => {
            const ta = textareaRef.current;
            const scrollTop = ta?.scrollTop ?? 0;
            const mainScroll = document.getElementById("main-scroll");
            const mainScrollTop = mainScroll?.scrollTop ?? 0;
            setBody(newBody);
            requestAnimationFrame(() => {
                if (ta) ta.scrollTop = scrollTop;
                if (mainScroll) mainScroll.scrollTop = mainScrollTop;
            });
        },
        [setBody]
    );


    // Character / line count
    const charCount = body.length;
    const lineCount = body.split("\n").length;

    // Reset editor when episode changes
    useEffect(() => {
        setTitle(initialTitle);
        resetBody(initialBody);
    }, [episodeId, initialTitle, initialBody]);

    // Save handler
    const handleSave = useCallback(async () => {
        if (saving) return;
        setSaving(true);
        try {
            await onSave(title, body);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch {
            // Error handled by parent
        } finally {
            setSaving(false);
        }
    }, [title, body, saving, onSave]);

    // Keyboard shortcuts
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "s") {
                e.preventDefault();
                handleSave();
            }
            if ((e.metaKey || e.ctrlKey) && e.key === "z") {
                if (document.activeElement === textareaRef.current) {
                    e.preventDefault();
                    if (e.shiftKey) {
                        redo();
                    } else {
                        undo();
                    }
                }
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [handleSave, undo, redo]);

    // Title inline edit
    const confirmTitle = () => {
        setEditingTitle(false);
        if (!title.trim()) setTitle(initialTitle);
    };

    // Insert markup at cursor (simple insert)
    const insertAtCursor = (text: string) => {
        const ta = textareaRef.current;
        if (!ta) return;
        const start = ta.selectionStart;
        const scrollTop = ta.scrollTop;
        const mainScroll = document.getElementById("main-scroll");
        const mainScrollTop = mainScroll?.scrollTop ?? 0;
        const newBody = body.slice(0, start) + text + body.slice(start);
        setBody(newBody);
        requestAnimationFrame(() => {
            ta.focus();
            const pos = start + text.length;
            ta.setSelectionRange(pos, pos);
            ta.scrollTop = scrollTop;
            if (mainScroll) mainScroll.scrollTop = mainScrollTop;
        });
    };

    // Insert ruby markup, replacing selected text if any
    const insertRuby = (rubyMarkup: string) => {
        const ta = textareaRef.current;
        if (!ta) return;
        const scrollTop = ta.scrollTop;
        const mainScroll = document.getElementById("main-scroll");
        const mainScrollTop = mainScroll?.scrollTop ?? 0;

        if (rubySelection.text && rubySelection.start !== rubySelection.end) {
            // Replace selected text with ruby markup
            const newBody =
                body.slice(0, rubySelection.start) +
                rubyMarkup +
                body.slice(rubySelection.end);
            setBody(newBody);
            requestAnimationFrame(() => {
                ta.focus();
                const pos = rubySelection.start + rubyMarkup.length;
                ta.setSelectionRange(pos, pos);
                ta.scrollTop = scrollTop;
                if (mainScroll) mainScroll.scrollTop = mainScrollTop;
            });
        } else {
            // No selection, just insert at cursor
            insertAtCursor(rubyMarkup);
        }
    };

    // Open ruby modal with current selection
    const handleRubyOpen = () => {
        const ta = textareaRef.current;
        if (ta) {
            const start = ta.selectionStart;
            const end = ta.selectionEnd;
            const selected = start !== end ? body.slice(start, end) : "";
            setRubySelection({ text: selected, start, end });
        } else {
            setRubySelection({ text: "", start: 0, end: 0 });
        }
        setRubyOpen(true);
    };

    return (
        <div className="py-4">
            {/* Work title */}
            <div className="mb-4 rounded-lg border-2 border-mp-primary bg-[#FFFBF2] px-4 py-2.5">
                <p className="text-sm font-bold text-mp-text">{workTitle}</p>
            </div>

            {/* Editor card */}
            <div className="rounded-xl border border-mp-border-light overflow-hidden shadow-sm">
                {/* Episode title header */}
                <div className="flex items-center gap-3 border-b border-mp-border-light px-4 py-3 bg-white">
                    {/* Sort order badge */}
                    <div className="flex items-center justify-center h-9 w-9 shrink-0 rounded-lg bg-mp-primary text-white text-sm font-bold">
                        {sortOrder}
                    </div>

                    {/* Editable title */}
                    {editingTitle ? (
                        <input
                            ref={titleInputRef}
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={confirmTitle}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") confirmTitle();
                            }}
                            autoFocus
                            className="flex-1 text-lg font-bold text-mp-text border-b-2 border-mp-primary bg-transparent outline-none py-0.5"
                        />
                    ) : (
                        <button
                            onClick={() => setEditingTitle(true)}
                            className="flex-1 flex items-center gap-2 group text-left"
                        >
                            <h2 className="text-lg font-bold text-mp-text truncate">
                                {title || "タイトル未設定"}
                            </h2>
                            <Pencil className="h-3.5 w-3.5 text-mp-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </button>
                    )}
                </div>

                {/* Text area */}
                <div>
                    <textarea
                        ref={textareaRef}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        spellCheck={false}
                        placeholder="本文を入力してください..."
                        className="w-full min-h-[60vh] resize-none border-0 outline-none p-5 sm:p-7"
                        style={{
                            fontFamily:
                                "'Hiragino Mincho ProN', 'Noto Serif JP', serif",
                            fontSize: "15px",
                            lineHeight: 2.0,
                        }}
                    />
                </div>

                {/* Character / line count */}
                <div className="flex items-center gap-4 px-4 py-2 border-t border-mp-border-light/50 bg-[#FAFAFA] text-xs text-mp-text-muted">
                    <span>{charCount.toLocaleString()} 文字</span>
                    <span>{lineCount.toLocaleString()} 行</span>
                </div>
            </div>

            {/* Toolbar - sticky bottom */}
            <div className="sticky bottom-0 z-10 rounded-b-xl overflow-hidden shadow-lg">
                <EditorToolbar
                    textareaRef={textareaRef}
                    body={body}
                    onBodyChange={setBodyKeepScroll}
                    onRubyOpen={handleRubyOpen}
                    onUndo={undo}
                    onRedo={redo}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onSave={handleSave}
                    saving={saving}
                    saved={saved}
                />
            </div>

            {/* Modals */}
            <RubyModal
                open={rubyOpen}
                onClose={() => setRubyOpen(false)}
                onInsert={insertRuby}
                initialBase={rubySelection.text}
            />
        </div>
    );
}
