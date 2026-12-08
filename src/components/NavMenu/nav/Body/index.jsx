import { motion } from 'framer-motion';
import styles from './style.module.scss';
import { blur, translate } from '../../anim';

export default function Body({links, selectedLink, setSelectedLink, onNavigate, activeSection}) {

    const getChars = (word) => {
        let chars = [];
        word.split("").forEach( (char, i) => {
          chars.push(
            <motion.span 
                custom={[i * 0.02, (word.length - i) * 0.01]} 
                variants={translate} initial="initial" 
                animate="enter" 
                exit="exit" 
                key={char + i}>
                {char}
            </motion.span>
            )
        })
        return chars;
    }
    
    return (
        <div className={styles.body}>
        {
            links.map( (link, index) => {
                const { title, href } = link;
                return <a key={title} href={href} aria-label={title} aria-current={activeSection === href.slice(1) ? 'location' : undefined} onClick={onNavigate}
                    onFocus={() => setSelectedLink({isActive: true, index})}
                    onBlur={() => setSelectedLink({isActive: false, index})}>
                <motion.p 
                    onMouseOver={() => {setSelectedLink({isActive: true, index})}} 
                    onMouseLeave={() => {setSelectedLink({isActive: false, index})}} 
                    variants={blur} 
                    animate={selectedLink.isActive && selectedLink.index != index ? "open" : "closed"}>
                    {getChars(title)}
                </motion.p>
                </a>
            })
        }
        </div>
    )
}
