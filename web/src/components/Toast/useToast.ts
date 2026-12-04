import { useCallback, useState } from "react";
import type { ToastType } from "./Toast";

interface UseToastReturn {
    toasts: Array<{ id: string; message: string; type: ToastType; persistent?: boolean }>;
    showToast: (message: string, type?: ToastType, persistent?: boolean) => string;
    dismissToast: (id: string) => void;
    dismissAll: () => void;
    setOnDismiss: (onDismiss: (id: string) => void) => void;
}

export const useToast = (): UseToastReturn => {
    const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: ToastType; persistent?: boolean }>>([]);
    const [onDismiss, setOnDismiss] = useState<((id: string) => void) | null>(null);

    const showToast = useCallback((message: string, type: ToastType = "info", persistent = false): string => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { id, message, type, persistent }]);
        if (!persistent && onDismiss) {
            setTimeout(() => {
                onDismiss(id);
            }, 4000);
        }
        return id;
    }, [onDismiss]);

    const dismissToast = useCallback((id: string) => {
        if (onDismiss) {
            onDismiss(id);
        } else {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }
    }, [onDismiss]);

    const dismissAll = useCallback(() => {
        setToasts([]);
    }, []);

    return { toasts, showToast, dismissToast, dismissAll, setOnDismiss };
};
