import { useCallback, useState } from "react";
import type { ToastType } from "./Toast";

interface UseToastReturn {
    toasts: Array<{ id: string; message: string; type: ToastType; persistent?: boolean }>;
    exiting: Set<string>;
    showToast: (message: string, type?: ToastType, persistent?: boolean) => string;
    dismissToast: (id: string) => void;
    dismissAll: () => void;
}

const EXIT_MS = 200;
const AUTO_DISMISS_MS = 4000;

export const useToast = (): UseToastReturn => {
    const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: ToastType; persistent?: boolean }>>([]);
    const [exiting, setExiting] = useState<Set<string>>(new Set());

    const showToast = useCallback((message: string, type: ToastType = "info", persistent = false): string => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, message, type, persistent }]);
        if (!persistent) {
            setTimeout(() => {
                setExiting((prev) => new Set([...prev, id]));
                setTimeout(() => {
                    setToasts((prev) => prev.filter((t) => t.id !== id));
                    setExiting((prev) => {
                        const next = new Set(prev);
                        next.delete(id);
                        return next;
                    });
                }, EXIT_MS);
            }, AUTO_DISMISS_MS);
        }
        return id;
    }, []);

    const dismissToast = useCallback((id: string) => {
        setExiting((prev) => new Set([...prev, id]));
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
            setExiting((prev) => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        }, EXIT_MS);
    }, []);

    const dismissAll = useCallback(() => {
        setToasts([]);
    }, []);

    return { toasts, exiting, showToast, dismissToast, dismissAll };
};
