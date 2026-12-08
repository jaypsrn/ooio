'use client';

import styles from './style.module.css';

export default function Project({ index, title, setModal }) {
  return (
    <div
      onMouseEnter={() => setModal({ active: true, index })}
      onMouseLeave={() => setModal({ active: false, index })}
      className={styles.project}
    >
      <h2>{title}</h2>
      <p>Design &amp; Development</p>
    </div>
  );
}
