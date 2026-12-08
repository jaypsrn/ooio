import { useLayoutEffect, useRef } from 'react'
import styles from './style.module.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function Intro() {

    const background = useRef(null);
    const introImage = useRef(null);

    useLayoutEffect( () => {
        gsap.registerPlugin(ScrollTrigger);

        const context = gsap.context(() => {
        const timeline = gsap.timeline({
            scrollTrigger: {
                trigger: document.documentElement,
                scrub: true,
                start: "top",
                end: "+=500px",
            },
        })

        timeline
            .from(background.current, {clipPath: `inset(15%)`})
            .to(introImage.current, {height: "200px"}, 0)
        })
        return () => context.revert()
    }, [])

    return (
        <div className={styles.homeHeader}>
            <div className={styles.backgroundImage} ref={background}>
                <img
                    src="/smooth-scroll/background.jpeg"
                    alt="background image"
                />
            </div>
            <div className={styles.intro}>
                    <div ref={introImage} data-scroll data-scroll-speed="0.3" data-scroll-enable-touch-speed className={styles.introImage}>
                        <img
                            src="/smooth-scroll/intro.png"
                            alt="intro image"
                        />
                    </div>
                    <h1 data-scroll data-scroll-speed="0.7" data-scroll-enable-touch-speed>SMOOTH SCROLL</h1>
             </div>
        </div>
    )
}
