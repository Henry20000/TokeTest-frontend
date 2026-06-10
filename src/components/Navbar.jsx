import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>▶</span>
          CINEVERSE
        </Link>

        <div className={styles.links}>
          <Link to="/" className={location.pathname === '/' ? styles.active : ''}>Phim</Link>
          <Link to="/my-tickets" className={location.pathname === '/my-tickets' ? styles.active : ''}>Vé Của Tôi</Link>
        </div>
      </div>
    </nav>
  )
}
