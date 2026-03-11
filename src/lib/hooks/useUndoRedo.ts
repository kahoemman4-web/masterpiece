import { useState, useRef, useCallback } from "react";

const MAX_HISTORY = 50;

export function useUndoRedo(initial: string) {
    const [value, setValue] = useState(initial);
    const undoStack = useRef<string[]>([]);
    const redoStack = useRef<string[]>([]);

    const set = useCallback(
        (next: string) => {
            undoStack.current = [
                ...undoStack.current.slice(-(MAX_HISTORY - 1)),
                value,
            ];
            redoStack.current = [];
            setValue(next);
        },
        [value]
    );

    const undo = useCallback(() => {
        if (!undoStack.current.length) return;
        redoStack.current = [...redoStack.current, value];
        const prev = undoStack.current.at(-1)!;
        undoStack.current = undoStack.current.slice(0, -1);
        setValue(prev);
    }, [value]);

    const redo = useCallback(() => {
        if (!redoStack.current.length) return;
        undoStack.current = [...undoStack.current, value];
        const next = redoStack.current.at(-1)!;
        redoStack.current = redoStack.current.slice(0, -1);
        setValue(next);
    }, [value]);

    const reset = useCallback((newValue: string) => {
        undoStack.current = [];
        redoStack.current = [];
        setValue(newValue);
    }, []);

    return {
        value,
        set,
        undo,
        redo,
        reset,
        canUndo: undoStack.current.length > 0,
        canRedo: redoStack.current.length > 0,
    };
}
