export type ToastType = "info" | "success" | "warning" | "error";

export interface ToastOptions {
    type?: ToastType;
    persistent?: boolean;
}

export interface ToastItem {
    id: string;
    message: string;
    type: ToastType;
    persistent?: boolean;
}
