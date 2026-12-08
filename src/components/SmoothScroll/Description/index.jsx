import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import styles from './style.module.css';

const description = 'OOIO IS AN ARCHITECTURAL DESIGN STUDIO TRANSFORMING CLIENT VISIONS INTO FUNCTIONAL, INSPIRING SPACES THROUGH THOUGHTFUL PLANNING, CLOSE COLLABORATION, AND CONSTRUCTION.'

export default function Description() {

  return (
    <div className={styles.description} >
        <AnimatedText>{description}</AnimatedText>
    </div>
  )
}

function AnimatedText({children}) {
    const text = useRef(null);

    useLayoutEffect( () => {
        gsap.registerPlugin(ScrollTrigger);
        const context = gsap.context(() => gsap.from(text.current, {
            scrollTrigger: {
                trigger: text.current,
                scrub: true,
                start: "0px bottom",
                end: "bottom+=400px bottom",
            },
            opacity: 0,
            left: "-200px",
            ease: "power3.Out"
        }))
        return () => context.revert()
    }, [])

    return <p ref={text}>{children}</p>
}
