import type { ToastItem, ToastType } from "../../model";
import styles from "./Toast.module.css";

interface ToastProps {
    toasts: ToastItem[];
    dismissToast: (id: string) => void;
    pauseToast: (id: string) => void;
    resumeToast: (id: string) => void;
}

const TYPE_CLASS: Record<ToastType, string> = {
    info: styles["toast--info"],
    success: styles["toast--success"],
    warning: styles["toast--warning"],
    error: styles["toast--error"],
};

const Toast = ({ toasts, dismissToast, pauseToast, resumeToast }: ToastProps) => {
    return (
        <div className={styles["toast-container"]} role="region" aria-label="Notifications">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`${styles["toast"]} ${TYPE_CLASS[toast.type]}`}
                    role={toast.type === "error" ? "alert" : "status"}
                    aria-atomic="true"
                    onMouseEnter={() => pauseToast(toast.id)}
                    onMouseLeave={() => resumeToast(toast.id)}
                    onFocus={() => pauseToast(toast.id)}
                    onBlur={() => resumeToast(toast.id)}
                >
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
