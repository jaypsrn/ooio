import styles from './style.module.scss';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { height } from '../anim';
import Body from './Body';
import Image from './Image';

const links = [
  {
    title: "Home",
    href: "#top",
    src: "home.png"
  },
  {
    title: "About",
    href: "#about",
    src: "about_us.png"
  },
  {
    title: "Services",
    href: "#services",
    src: "about_us.png"
  },
  {
    title: "Projects",
    href: "#projects",
    src: "lookbook.png"
  },
  {
    title: "Team",
    href: "#team",
    src: "home.png"
  },
  {
    title: "Contact",
    href: "#contact",
    src: "contact.png"
  }
]

export default function Nav({onNavigate, activeSection}) {

  const [selectedLink, setSelectedLink] = useState({isActive: false, index: 0});

  return (
    <motion.nav aria-label="Main navigation" variants={height} initial="initial" animate="enter" exit="exit" className={styles.nav} data-lenis-prevent>
      <div className={styles.wrapper}>
        <div className={styles.container}>
          <Body links={links} selectedLink={selectedLink} setSelectedLink={setSelectedLink} onNavigate={onNavigate} activeSection={activeSection}/>
        </div>
        <Image src={links[selectedLink.index].src} isActive={selectedLink.isActive}/>
      </div>
    </motion.nav>
  )
}
