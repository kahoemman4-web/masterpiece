"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RubyModalProps {
    open: boolean;
    onClose: () => void;
    onInsert: (text: string) => void;
    initialBase?: string;
}

export function RubyModal({ open, onClose, onInsert, initialBase = "" }: RubyModalProps) {
    const [base, setBase] = useState("");
    const [ruby, setRuby] = useState("");

    // Sync initialBase when modal opens
    useEffect(() => {
        if (open) {
            setBase(initialBase);
            setRuby("");
        }
    }, [open, initialBase]);

    const handleInsert = () => {
        if (!base || !ruby) return;
        onInsert(`｜${base}《${ruby}》`);
        setBase("");
        setRuby("");
        onClose();
    };

    const handleClose = () => {
        setBase("");
        setRuby("");
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>ルビを挿入</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="ruby-base">親文字</Label>
                        <Input
                            id="ruby-base"
                            value={base}
                            onChange={(e) => setBase(e.target.value)}
                            placeholder="薔薇"
                            className="border-mp-border-light focus-visible:ring-mp-primary"
                            autoFocus={!initialBase}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ruby-text">読み仮名</Label>
                        <Input
                            id="ruby-text"
                            value={ruby}
                            onChange={(e) => setRuby(e.target.value)}
                            placeholder="ばら"
                            className="border-mp-border-light focus-visible:ring-mp-primary"
                            autoFocus={!!initialBase}
                        />
                    </div>
                    {/* Preview */}
                    {base && ruby && (
                        <div className="rounded-lg border border-mp-border-light p-4 bg-mp-bg text-center">
                            <span className="text-sm text-mp-text-muted mb-1 block">
                                プレビュー
                            </span>
                            <span
                                className="text-lg"
                                style={{
                                    fontFamily:
                                        "'Hiragino Mincho ProN', 'Noto Serif JP', serif",
                                }}
                            >
                                <ruby>
                                    {base}
                                    <rt style={{ fontSize: "0.6em" }}>
                                        {ruby}
                                    </rt>
                                </ruby>
                            </span>
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={handleClose}>
                        キャンセル
                    </Button>
                    <Button
                        onClick={handleInsert}
                        disabled={!base || !ruby}
                        className="bg-mp-primary hover:bg-mp-primary-light text-white"
                    >
                        挿入
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
