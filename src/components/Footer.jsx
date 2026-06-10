import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <span className={styles.logo}>▶ CINEVERSE</span>
          <p>Trải nghiệm điện ảnh đỉnh cao</p>
        </div>
        <div className={styles.copy}>© 2024 CineVerse. All rights reserved.</div>
      </div>
    </footer>
  )
}
