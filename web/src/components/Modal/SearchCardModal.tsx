import { useState, type FormEvent } from "react";
import Modal from "./Modal";

interface SearchCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSearchCard: (cardName: string) => void;
}

const SearchCardModal = ({
    isOpen,
    onClose,
    onSearchCard,
}: SearchCardModalProps) => {
    const [query, setQuery] = useState("");

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!query.trim()) return;
        onSearchCard(query.trim());
        setQuery("");
        onClose();
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2>Search Card</h2>
            <form onSubmit={handleSubmit}>
                <label htmlFor="search-card-input">Card name</label>
                <input
                    id="search-card-input"
                    type="text"
                    placeholder="e.g. Lightning Bolt"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                />
                <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
                    <button type="submit">Search</button>
                    <button type="button" onClick={onClose}>
                        Cancel
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default SearchCardModal;
