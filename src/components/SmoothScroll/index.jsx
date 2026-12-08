import Intro from './Intro'
import Description from './Description'
import styles from './style.module.css'

export default function SmoothScroll() {
  return (
    <section className={styles.main} id="top" aria-label="Smooth Scroll">
      <Intro />
      <Description />
    </section>
  )
}
