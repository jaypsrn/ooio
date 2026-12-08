import styles from './style.module.scss';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { opacity, background } from './anim';
import Nav from './nav';
import AnimatedThemeToggler from '../AnimatedThemeToggler';

export default function NavMenu({ theme, onThemeChange, showThemeToggle, activeSection }) {

    const [isActive, setIsActive] = useState(false);
    const trigger = useRef(null);

    useEffect(() => {
        if (!isActive) return;
        const close = () => setIsActive(false);
        const handleKey = (event) => {
            if (event.key === 'Escape') {
                close();
                trigger.current?.focus();
            }
        };
        window.addEventListener('hashchange', close);
        window.addEventListener('keydown', handleKey);
        return () => {
            window.removeEventListener('hashchange', close);
            window.removeEventListener('keydown', handleKey);
        };
    }, [isActive]);

    const navigate = (event) => {
        setIsActive(false);
        const section = event.currentTarget.hash.slice(1);
        requestAnimationFrame(() => {
            if (document.querySelector('.presentation')) window.dispatchEvent(new Event('presentation:navigate'));
            else document.getElementById(section)?.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
    };

    return (
        <header className={styles.header}>
            <div className={styles.bar}>
                <a href="#top" className={styles.brand} aria-label="OOIO home" onClick={navigate}>
                    <img
                        className={theme === 'dark' ? styles.brandImageDark : undefined}
                        src="/ooio-mark.png"
                        alt="OOIO"
                        width="1814"
                        height="504"
                    />
                </a>
                <button type="button" ref={trigger} aria-expanded={isActive} aria-label={isActive ? 'Close' : 'Menu'} onClick={() => setIsActive(!isActive)} className={styles.el}>
                    <div className={`${styles.burger} ${isActive ? styles.burgerActive : ""}`}></div>
                    <div className={styles.label}>
                        <motion.p variants={opacity} animate={!isActive ? "open" : "closed"}>Menu</motion.p>
                        <motion.p variants={opacity} animate={isActive ? "open" : "closed"}>Close</motion.p>
                    </div>
                </button>
                {showThemeToggle && (
                    <div className={styles.themeToggle}>
                        <AnimatedThemeToggler theme={theme} onThemeChange={onThemeChange} />
                    </div>
                )}
            </div>
            <motion.div variants={background} initial="initial" animate={isActive ? "open" : "closed"} className={styles.background}></motion.div>
            <AnimatePresence mode="wait">
                {isActive && <Nav onNavigate={navigate} activeSection={activeSection} />}
            </AnimatePresence>
        </header>
    )
}
