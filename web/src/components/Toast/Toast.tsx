import { useEffect, useState } from "react";
import styles from "./Toast.module.css";
import { useToast } from "./useToast";

type ToastType = "info" | "success" | "error";

interface ToastItem {
    id: string;
    message: string;
    type: ToastType;
    persistent?: boolean;
}

interface ToastProps {
    toasts: ToastItem[];
}

const TYPE_CLASS: Record<ToastType, string> = {
    info: styles["toast--info"],
    success: styles["toast--success"],
    error: styles["toast--error"],
};

const TYPE_LABEL: Record<ToastType, string> = {
    info: "Information",
    success: "Success",
    error: "Error",
};

const EXIT_MS = 200;

const Toast = ({ toasts }: ToastProps) => {
    const { setOnDismiss, dismissToast } = useToast();
    const [exiting, setExiting] = useState<Set<string>>(new Set());

    useEffect(() => {
        setOnDismiss((id) => {
            // Mark exiting so the slide-out animation plays
            setExiting((prev) => new Set([...prev, id]));
            setTimeout(() => {
                dismissToast(id);
                setExiting((prev) => {
                    const next = new Set(prev);
                    next.delete(id);
                    return next;
                });
            }, EXIT_MS);
        });
    }, [setOnDismiss, dismissToast]);

    return (
        <div className={styles["toast-container"]} aria-live="polite" aria-label="Notifications">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`${styles["toast"]} ${TYPE_CLASS[toast.type]} ${
                        exiting.has(toast.id) ? styles["toast--exit"] : ""
                    }`}
                    role="alert"
                >
                    <span className={styles["toast__visually-hidden"]}>{TYPE_LABEL[toast.type]}</span>
                    <span className={styles["toast__message"]}>{toast.message}</span>
                    <button
                        className={styles["toast__dismiss"]}
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={() => dismissToast(toast.id)}
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
};

export default Toast;
