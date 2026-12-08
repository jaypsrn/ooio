import styles from './styles.module.scss';
import blurPreviews from './blur-previews.json';
import Lenis from '@studio-freight/lenis';
import { animate, useMotionValue, useReducedMotion, useTransform, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import GrainOverlay from './GrainOverlay';

const START_PROGRESS = 0.045;

export default function ZoomParallax({ phase, onComplete }) {
    const lenisRef = useRef(null);
    const progress = useMotionValue(phase === 'done' ? 1 : START_PROGRESS);
    const reducedMotion = useReducedMotion();
    const [showGrain, setShowGrain] = useState(phase === 'done');

    useEffect(() => {
        const lenis = new Lenis();
        lenisRef.current = lenis;
        let frame = requestAnimationFrame(raf);
        function raf(time) {
            lenis.raf(time);
            frame = requestAnimationFrame(raf);
        }
        return () => {
            cancelAnimationFrame(frame);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (phase === 'done') {
            progress.set(1);
            lenisRef.current?.start();
            return;
        }
        const root = document.documentElement;
        const previousOverflow = root.style.overflow;
        const previousGutter = root.style.scrollbarGutter;
        root.style.scrollbarGutter = 'stable';
        root.style.overflow = 'hidden';
        lenisRef.current?.stop();
        return () => {
            root.style.overflow = previousOverflow;
            root.style.scrollbarGutter = previousGutter;
            lenisRef.current?.start();
        };
    }, [phase, progress]);

    useEffect(() => {
        if (phase !== 'playing') return;
        if (reducedMotion) {
            progress.set(1);
            const frame = requestAnimationFrame(() => setShowGrain(true));
            return () => cancelAnimationFrame(frame);
        }
        const controls = animate(progress, 1, {
            delay: 0.25,
            duration: 4,
            ease: [0.76, 0, 0.24, 1],
            onComplete: () => setShowGrain(true),
        });
        return () => controls.stop();
    }, [phase, progress, reducedMotion]);

    const scale4 = useTransform(progress, [0, 1], [1, 4]);
    const scale5 = useTransform(progress, [0, 1], [1, 5]);
    const scale6 = useTransform(progress, [0, 1], [1, 6]);
    const scale8 = useTransform(progress, [0, 1], [1, 8]);
    const scale9 = useTransform(progress, [0, 1], [1, 9]);

    const pictures = [
        {
            src: '1.jpeg',
            scale: scale4
        },
        {
            src: '2.jpeg',
            scale: scale5
        },
        {
            src: '3.jpg',
            scale: scale6
        },
        {
            src: '4.jpg',
            scale: scale5
        },
        {
            src: '5.jpg',
            scale: scale6
        },
        {
            src: '6.jpg',
            scale: scale8
        },
        {
            src: '7.jpeg',
            scale: scale9
        }
    ]

    return (
        <section className={styles.hero} id="top" aria-label="Zoom parallax">
          <div id="zoom-parallax-scene" className={styles.container}>
            <div className={styles.sticky}>
                {
                    pictures.map( ({src, scale}, index) => {
                        return <motion.div key={index} style={{scale}} className={styles.el}>
                            <div className={styles.imageContainer}>
                                <img
                                    src={`/zoom-parallax/${src}`}
                                    loading="lazy"
                                    decoding="async"
                                    alt="image"
                                    style={{ backgroundImage: `url("${blurPreviews[src]}")` }}
                                    onLoad={(event) => { event.currentTarget.style.backgroundImage = 'none'; }}
                                />
                            </div>
                        </motion.div>
                    })
                }
                {showGrain && (
                    <GrainOverlay
                        className={styles.grain}
                        animateFall={phase === 'playing' && !reducedMotion}
                        completeImmediately={phase === 'playing' && reducedMotion}
                        onComplete={onComplete}
                    />
                )}
            </div>
          </div>
        </section>
    )
}
