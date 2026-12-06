import styles from "./Header.module.css"

const Header = () => {
    return (
        <>
            <div className={styles.rootContainer}>
                <header className={styles.header}>
                    <a href="">
                        <h1 className={styles.headerTitleHeader}>MTG Proxy Print</h1>
                    </a>
                    <nav className={styles.headerNavigationBar}>
                        <ol className={styles.navigationBarList}>
                            <li className={styles.listItem}>
                                <a href="">How to Use</a>
                            </li>
                            <li className={styles.listItem}>
                                <a href="">Decks</a>
                            </li>
                            <li className={styles.listItem}>
                                <a href="">Contact Me</a>
                            </li>
                        </ol>
                    </nav>
                </header>
            </div>
        </>
    );
}

export default Header;
