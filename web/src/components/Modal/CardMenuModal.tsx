import Modal from "./Modal";

interface CardMenuModalProps {
    isOpen: boolean;
    onClose: () => void;
    cardName: string;
    onIncrement: () => void;
    onDecrement: () => void;
    onRemoveAll: () => void;
}

const CardMenuModal = ({
    isOpen,
    onClose,
    cardName,
    onIncrement,
    onDecrement,
    onRemoveAll,
}: CardMenuModalProps) => {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2>{cardName}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <button type="button" onClick={() => { onIncrement(); onClose(); }}>
                    +1
                </button>
                <button type="button" onClick={() => { onDecrement(); onClose(); }}>
                    -1
                </button>
                <button type="button" onClick={() => { onRemoveAll(); onClose(); }}>
                    Remove all
                </button>
            </div>
        </Modal>
    );
};

export default CardMenuModal;
