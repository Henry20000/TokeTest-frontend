import { useState, useEffect } from 'react'
import { getMovies } from '../api'
import MovieCard from '../components/MovieCard'
import styles from './HomePage.module.css'

const GENRES = ['Tất cả', 'Sci-Fi', 'Action', 'Drama', 'Thriller', 'History', 'Crime', 'Adventure']

export default function HomePage() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [genre, setGenre] = useState('Tất cả')
  const [search, setSearch] = useState('')
  const [heroIndex, setHeroIndex] = useState(0)

  useEffect(() => {
    getMovies().then(r => {
      setMovies(r.data.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!movies.length) return
    const t = setInterval(() => setHeroIndex(i => (i + 1) % Math.min(movies.length, 3)), 5000)
    return () => clearInterval(t)
  }, [movies])

  const hero = movies[heroIndex]

  const filtered = movies.filter(m => {
    const matchGenre = genre === 'Tất cả' || m.genre.includes(genre)
    const matchSearch = m.title.toLowerCase().includes(search.toLowerCase())
    return matchGenre && matchSearch
  })

  return (
    <div>
      {/* Hero */}
      {hero && (
        <div className={styles.hero} key={hero.id}>
          <div className={styles.heroBackdrop}>
            <img src={hero.backdrop} alt={hero.title} />
            <div className={styles.heroGradient} />
          </div>
          <div className={`container ${styles.heroContent}`}>
            <div className={styles.heroMeta}>
              {hero.genre.map(g => <span className="tag" key={g}>{g}</span>)}
              <span className={styles.heroRating}>★ {hero.rating}</span>
            </div>
            <h1 className={styles.heroTitle}>{hero.title}</h1>
            <p className={styles.heroDesc}>{hero.description}</p>
            <div className={styles.heroBtns}>
              <a href={`/movies/${hero.id}`} className="btn-primary">Xem Chi Tiết</a>
              <span style={{ color: 'var(--text2)', fontSize: 14 }}>{hero.duration} phút · {hero.releaseYear}</span>
            </div>
          </div>
          <div className={styles.heroDots}>
            {movies.slice(0,3).map((_, i) => (
              <button key={i} className={`${styles.dot} ${i === heroIndex ? styles.dotActive : ''}`} onClick={() => setHeroIndex(i)} />
            ))}
          </div>
        </div>
      )}

      <div className="container" style={{ paddingTop: 60 }}>
        {/* Filters */}
        <div className={styles.filters}>
          <div className={styles.genres}>
            {GENRES.map(g => (
              <button
                key={g}
                className={`${styles.genreBtn} ${genre === g ? styles.genreActive : ''}`}
                onClick={() => setGenre(g)}
              >{g}</button>
            ))}
          </div>
          <input
            className={styles.search}
            type="text"
            placeholder="Tìm phim..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Grid */}
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            {genre === 'Tất cả' ? 'Đang Chiếu' : genre}
            <span>{filtered.length} phim</span>
          </h2>
          {loading ? (
            <div className={styles.grid}>
              {Array(6).fill(0).map((_, i) => (
                <div key={i}>
                  <div className="skeleton" style={{ aspectRatio: '2/3', borderRadius: 12 }} />
                  <div className="skeleton" style={{ height: 16, marginTop: 12, borderRadius: 4 }} />
                  <div className="skeleton" style={{ height: 12, marginTop: 8, width: '60%', borderRadius: 4 }} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className={styles.empty}>Không tìm thấy phim nào.</div>
          ) : (
            <div className={styles.grid}>
              {filtered.map(movie => <MovieCard key={movie.id} movie={movie} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
