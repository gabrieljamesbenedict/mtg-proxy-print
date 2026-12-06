import type { ToastItem, ToastType } from "../../model";
import { cn } from "../../utils";
import styles from "./Toast.module.css";

interface ToastProps {
    toasts: ToastItem[];
    dismissToast: (id: string) => void;
    pauseToast: (id: string) => void;
    resumeToast: (id: string) => void;
}

const TYPE_CLASS: Record<ToastType, string> = {
    info: styles.toast__Info,
    success: styles.toast__Success,
    warning: styles.toast__Warning,
    error: styles.toast__Error,
};

const Toast = ({ toasts, dismissToast, pauseToast, resumeToast }: ToastProps) => {
    return (
        <div className={styles.toastContainer} role="region" aria-label="Notifications">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn(styles.toast, TYPE_CLASS[toast.type])}
                    role={toast.type === "error" ? "alert" : "status"}
                    aria-atomic="true"
                    onMouseEnter={() => pauseToast(toast.id)}
                    onMouseLeave={() => resumeToast(toast.id)}
                    onFocus={() => pauseToast(toast.id)}
                    onBlur={() => resumeToast(toast.id)}
                >
                    <span className={styles.toast__Message}>{toast.message}</span>
                    <button
                        className={styles.toast__Dismiss}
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
