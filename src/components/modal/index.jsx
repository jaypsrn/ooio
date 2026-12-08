'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import gsap from 'gsap';
import styles from './style.module.css';

const scaleAnimation = {
  initial: { scale: 0, x: '-50%', y: '-50%' },
  enter: { scale: 1, x: '-50%', y: '-50%', transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } },
  closed: { scale: 0, x: '-50%', y: '-50%', transition: { duration: 0.4, ease: [0.32, 0, 0.67, 0] } },
};

export default function Modal({ modal, projects }) {
  const modalContainer = useRef(null);
  const cursor = useRef(null);
  const cursorLabel = useRef(null);

  useEffect(() => {
    const moveContainerX = gsap.quickTo(modalContainer.current, 'left', { duration: 0.8, ease: 'power3' });
    const moveContainerY = gsap.quickTo(modalContainer.current, 'top', { duration: 0.8, ease: 'power3' });
    const moveCursorX = gsap.quickTo(cursor.current, 'left', { duration: 0.5, ease: 'power3' });
    const moveCursorY = gsap.quickTo(cursor.current, 'top', { duration: 0.5, ease: 'power3' });
    const moveLabelX = gsap.quickTo(cursorLabel.current, 'left', { duration: 0.45, ease: 'power3' });
    const moveLabelY = gsap.quickTo(cursorLabel.current, 'top', { duration: 0.45, ease: 'power3' });

    const onMouseMove = (event) => {
      const { pageX, pageY } = event;
      moveContainerX(pageX);
      moveContainerY(pageY);
      moveCursorX(pageX);
      moveCursorY(pageY);
      moveLabelX(pageX);
      moveLabelY(pageY);
    };
    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  const { active, index } = modal;

  return (
    <>
      <motion.div ref={modalContainer} variants={scaleAnimation} initial="initial" animate={active ? 'enter' : 'closed'} className={styles.modalContainer}>
        <div className={styles.modalSlider} style={{ top: `${index * -100}%` }}>
          {projects.map((project, projectIndex) => (
            <div className={styles.modal} style={{ backgroundColor: project.color }} key={`modal_${projectIndex}`}>
              <Image src={`/images/${project.src}`} width={300} height={0} alt={project.title} />
            </div>
          ))}
        </div>
      </motion.div>
      <motion.div ref={cursor} className={styles.cursor} variants={scaleAnimation} initial="initial" animate={active ? 'enter' : 'closed'} />
      <motion.div ref={cursorLabel} className={styles.cursorLabel} variants={scaleAnimation} initial="initial" animate={active ? 'enter' : 'closed'}>View</motion.div>
    </>
  );
}
