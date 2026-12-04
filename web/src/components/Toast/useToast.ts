import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastItem, ToastOptions } from "../../model";

interface UseToastReturn {
    toasts: ToastItem[];
    showToast: (message: string, options?: ToastOptions) => string;
    dismissToast: (id: string) => void;
    dismissAll: () => void;
    pauseToast: (id: string) => void;
    resumeToast: (id: string) => void;
}

interface TimerEntry {
    timeout: ReturnType<typeof setTimeout> | null;
    remaining: number;
    startedAt: number;
}

const AUTO_DISMISS_MS = 4000;
const MAX_TOASTS = 5;

export const useToast = (): UseToastReturn => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timersRef = useRef<Map<string, TimerEntry>>(new Map());

    const startTimer = useCallback((id: string, entry: TimerEntry) => {
        entry.startedAt = Date.now();
        entry.timeout = setTimeout(() => {
            timersRef.current.delete(id);
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, Math.max(0, entry.remaining));
    }, []);

    // Keep timers in sync with the toast list: schedule new non-persistent
    // toasts and clear timers for toasts that were dismissed or evicted.
    useEffect(() => {
        const timers = timersRef.current;
        const liveIds = new Set(toasts.map((t) => t.id));

        for (const [id, entry] of timers) {
            if (!liveIds.has(id)) {
                if (entry.timeout !== null) clearTimeout(entry.timeout);
                timers.delete(id);
            }
        }

        for (const toast of toasts) {
            if (!toast.persistent && !timers.has(toast.id)) {
                const entry: TimerEntry = { timeout: null, remaining: AUTO_DISMISS_MS, startedAt: 0 };
                timers.set(toast.id, entry);
                startTimer(toast.id, entry);
            }
        }
    }, [toasts, startTimer]);

    // Clear every pending timer when the hook unmounts.
    useEffect(() => {
        const timers = timersRef.current;
        return () => {
            for (const entry of timers.values()) {
                if (entry.timeout !== null) clearTimeout(entry.timeout);
            }
            timers.clear();
        };
    }, []);

    const showToast = useCallback((message: string, options: ToastOptions = {}): string => {
        const { type = "info", persistent = false } = options;
        const id = crypto.randomUUID();
        setToasts((prev) => {
            const next = [...prev, { id, message, type, persistent }];
            return next.length > MAX_TOASTS ? next.slice(next.length - MAX_TOASTS) : next;
        });
        return id;
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const dismissAll = useCallback(() => {
        setToasts([]);
    }, []);

    const pauseToast = useCallback((id: string) => {
        const entry = timersRef.current.get(id);
        if (!entry || entry.timeout === null) return;
        entry.remaining = Math.max(0, entry.remaining - (Date.now() - entry.startedAt));
        clearTimeout(entry.timeout);
        entry.timeout = null;
    }, []);

    const resumeToast = useCallback(
        (id: string) => {
            const entry = timersRef.current.get(id);
            if (!entry || entry.timeout !== null) return;
            startTimer(id, entry);
        },
        [startTimer]
    );

    return { toasts, showToast, dismissToast, dismissAll, pauseToast, resumeToast };
};
