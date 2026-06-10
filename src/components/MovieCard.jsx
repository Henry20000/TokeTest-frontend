import { Link } from 'react-router-dom'
import styles from './MovieCard.module.css'

export default function MovieCard({ movie }) {
  return (
    <Link to={`/movies/${movie.id}`} className={styles.card}>
      <div className={styles.poster}>
        <img src={movie.poster} alt={movie.title} loading="lazy" />
        <div className={styles.overlay}>
          <span className={styles.bookBtn}>Đặt Vé</span>
        </div>
        <div className={styles.rating}>★ {movie.rating}</div>
        <div className={styles.age}>{movie.ageRating}</div>
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{movie.title}</h3>
        <div className={styles.meta}>
          <span>{movie.genre.join(' · ')}</span>
          <span>{movie.duration} phút</span>
        </div>
      </div>
    </Link>
  )
}
