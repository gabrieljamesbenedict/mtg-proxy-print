import { useCallback, useState } from "react";

export interface ModalState {
    isOpen: boolean;
    id: string;
}

export const useModal = (): ModalState & {
    open: () => void;
    close: () => void;
    toggle: () => void;
} => {
    const [isOpen, setIsOpen] = useState(false);
    const [id] = useState(() => crypto.randomUUID());

    const open = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);
    const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

    return { isOpen, id, open, close, toggle };
};
