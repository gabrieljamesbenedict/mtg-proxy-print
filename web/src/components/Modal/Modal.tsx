import { useEffect, useCallback, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../utils";
import styles from "./Modal.module.css";

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: ReactNode;
    closeOnBackdropClick?: boolean;
    closeOnEscape?: boolean;
    className?: string;
    ariaLabelledBy?: string;
}

const Modal = ({
    isOpen,
    onClose,
    children,
    closeOnBackdropClick = true,
    closeOnEscape = true,
    className,
    ariaLabelledBy,
}: ModalProps) => {
    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (closeOnEscape && event.key === "Escape") {
                onClose();
            }
        },
        [onClose, closeOnEscape]
    );

    useEffect(() => {
        if (!isOpen) return;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = "";
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    return createPortal(
        <div className={styles.modalOverlay} onClick={closeOnBackdropClick ? onClose : undefined}>
            <div
                className={cn(styles.modalContainer, className)}
                role="dialog"
                aria-modal="true"
                aria-labelledby={ariaLabelledBy}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
