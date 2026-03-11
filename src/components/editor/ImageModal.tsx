"use client";

import { useState, useRef, useCallback } from "react";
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
import { ImageIcon, Loader2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface ImageModalProps {
    open: boolean;
    onClose: () => void;
    onInsert: (text: string) => void;
    episodeId: string;
}

const supabase = createClient();

export function ImageModal({
    open,
    onClose,
    onInsert,
    episodeId,
}: ImageModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [caption, setCaption] = useState("");
    const [uploading, setUploading] = useState(false);
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = (f: File) => {
        if (!f.type.startsWith("image/")) {
            toast.error("画像ファイルを選択してください");
            return;
        }
        setFile(f);
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        if (f) handleFile(f);
    }, []);

    const handleInsert = async () => {
        if (!file) return;
        setUploading(true);

        const filename = `${Date.now()}_${file.name}`;
        const path = `episode-images/${episodeId}/${filename}`;

        const { error } = await supabase.storage
            .from("episode-images")
            .upload(path, file, { upsert: true });

        if (error) {
            toast.error("画像のアップロードに失敗しました", {
                description: error.message,
            });
            setUploading(false);
            return;
        }

        const {
            data: { publicUrl },
        } = supabase.storage.from("episode-images").getPublicUrl(path);

        const markupText = caption
            ? `[画像：${publicUrl}　${caption}]`
            : `[画像：${publicUrl}　画像]`;

        onInsert(markupText);
        setFile(null);
        setCaption("");
        setUploading(false);
        onClose();
    };

    const handleClose = () => {
        setFile(null);
        setCaption("");
        setDragging(false);
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>画像を挿入</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    {/* Drop zone */}
                    <div
                        onClick={() => inputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                        className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors ${dragging
                                ? "border-mp-primary bg-[#FFFBF2]"
                                : "border-mp-border-light hover:border-mp-primary/50"
                            }`}
                    >
                        {file ? (
                            <div className="space-y-2">
                                <ImageIcon className="h-8 w-8 mx-auto text-mp-primary" />
                                <p className="text-sm font-medium text-mp-text">
                                    {file.name}
                                </p>
                                <p className="text-xs text-mp-text-muted">
                                    {(file.size / 1024).toFixed(0)} KB
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Upload className="h-8 w-8 mx-auto text-mp-text-muted" />
                                <p className="text-sm text-mp-text-muted">
                                    ドラッグ＆ドロップ または クリックで選択
                                </p>
                            </div>
                        )}
                        <input
                            ref={inputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFile(f);
                            }}
                        />
                    </div>

                    {/* Caption */}
                    <div className="space-y-2">
                        <Label htmlFor="img-caption">
                            キャプション（任意）
                        </Label>
                        <Input
                            id="img-caption"
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder="画像の説明"
                            className="border-mp-border-light focus-visible:ring-mp-primary"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={handleClose}>
                        キャンセル
                    </Button>
                    <Button
                        onClick={handleInsert}
                        disabled={!file || uploading}
                        className="bg-mp-primary hover:bg-mp-primary-light text-white gap-2"
                    >
                        {uploading && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        挿入
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
