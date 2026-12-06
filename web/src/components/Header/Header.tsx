import styles from "./Header.module.css"

const Header = () => {
    return (
        <>
            <div className={styles.rootContainer}>
                <header className={styles.header}>
                    <a href="">
                        <h1 className={styles.header__TitleHeader}>MTG Proxy Print</h1>
                    </a>
                    <nav className={styles.header__NavigationBar}>
                        <ol className={styles.navigationBar__List}>
                            <li className={styles.list__Item}>
                                <a href="">How to Use</a>
                            </li>
                            <li className={styles.list__Item}>
                                <a href="">Decks</a>
                            </li>
                            <li className={styles.list__Item}>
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