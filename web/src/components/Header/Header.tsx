import { useEffect, useState } from "react";
import { cn } from "../../utils";
import styles from "./Header.module.css";

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        if (!isMenuOpen) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isMenuOpen]);

    return (
        <div className={styles.rootContainer}>
            <header className={styles.header}>
                <a href="">
                    <h1 className={styles.headerTitleHeader}>MTG Proxy Print</h1>
                </a>
                <button
                    type="button"
                    className={styles.headerMenuToggle}
                    aria-expanded={isMenuOpen}
                    aria-controls="header-nav"
                    aria-label="Toggle navigation menu"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                >
                    {isMenuOpen ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    ) : (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="3" y1="12" x2="21" y2="12" />
                            <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    )}
                </button>
                <nav
                    id="header-nav"
                    className={cn(
                        styles.headerNavigationBar,
                        isMenuOpen && styles.headerNavigationBarOpen
                    )}
                >
                    <ol className={styles.navigationBarList}>
                        <li className={styles.listItem}>
                            <a href="" onClick={() => setIsMenuOpen(false)}>How to Use</a>
                        </li>
                        <li className={styles.listItem}>
                            <a href="" onClick={() => setIsMenuOpen(false)}>Decks</a>
                        </li>
                        <li className={styles.listItem}>
                            <a href="" onClick={() => setIsMenuOpen(false)}>Contact Me</a>
                        </li>
                    </ol>
                </nav>
            </header>
        </div>
    );
};

export default Header;
