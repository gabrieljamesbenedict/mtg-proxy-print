import { useCallback, useState } from "react";
import type { ToastType } from "./Toast";

interface UseToastReturn {
    toasts: Array<{ id: string; message: string; type: ToastType; persistent?: boolean }>;
    showToast: (message: string, type?: ToastType, persistent?: boolean) => string;
    dismissToast: (id: string) => void;
    dismissAll: () => void;
}

const AUTO_DISMISS_MS = 4000;

export const useToast = (): UseToastReturn => {
    const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: ToastType; persistent?: boolean }>>([]);

    const showToast = useCallback((message: string, type: ToastType = "info", persistent = false): string => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, message, type, persistent }]);
        if (!persistent) {
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
            }, AUTO_DISMISS_MS);
        }
        return id;
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const dismissAll = useCallback(() => {
        setToasts([]);
    }, []);

    return { toasts, showToast, dismissToast, dismissAll };
};
