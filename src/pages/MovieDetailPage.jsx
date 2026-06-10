import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMovie, getShowtimes, getCinemas } from '../api'
import styles from './MovieDetailPage.module.css'

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })
}

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

export default function MovieDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [showtimes, setShowtimes] = useState([])
  const [cinemas, setCinemas] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedCinema, setSelectedCinema] = useState('')
  const [loading, setLoading] = useState(true)

  const today = new Date()
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    return d.toISOString().split('T')[0]
  })

  useEffect(() => {
    Promise.all([getMovie(id), getCinemas()]).then(([m, c]) => {
      setMovie(m.data.data)
      setCinemas(c.data.data)
      setSelectedDate(dates[0])
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!selectedDate) return
    getShowtimes({ movieId: id, date: selectedDate, cinemaId: selectedCinema || undefined })
      .then(r => setShowtimes(r.data.data))
  }, [id, selectedDate, selectedCinema])

  if (loading) return <div className={styles.loading}><div className="skeleton" style={{width:200,height:300,borderRadius:12}} /></div>
  if (!movie) return <div className={styles.loading}>Không tìm thấy phim</div>

  const grouped = cinemas.reduce((acc, c) => {
    const sts = showtimes.filter(s => s.cinemaId === c.id)
    if (sts.length) acc[c.id] = { cinema: c, times: sts }
    return acc
  }, {})

  return (
    <div className={styles.page}>
      {/* Backdrop */}
      <div className={styles.backdrop}>
        <img src={movie.backdrop} alt={movie.title} />
        <div className={styles.backdropOverlay} />
      </div>

      <div className="container">
        <div className={styles.hero}>
          <img src={movie.poster} alt={movie.title} className={styles.poster} />
          <div className={styles.info}>
            <div className={styles.tags}>
              {movie.genre.map(g => <span className="tag" key={g}>{g}</span>)}
              <span className={styles.ageTag}>{movie.ageRating}</span>
            </div>
            <h1 className={styles.title}>{movie.title}</h1>
            <div className={styles.meta}>
              <span>★ {movie.rating} / 10</span>
              <span>·</span>
              <span>{movie.duration} phút</span>
              <span>·</span>
              <span>{movie.releaseYear}</span>
              <span>·</span>
              <span>{movie.language}</span>
            </div>
            <p className={styles.desc}>{movie.description}</p>
            <div className={styles.crew}>
              <div><span>Đạo diễn</span><strong>{movie.director}</strong></div>
              <div><span>Diễn viên</span><strong>{movie.cast.join(', ')}</strong></div>
            </div>
          </div>
        </div>

        {/* Showtime picker */}
        <div className={styles.showtimeSection}>
          <h2 className={styles.sectionTitle}>Chọn Suất Chiếu</h2>

          <div className={styles.datePicker}>
            {dates.map(d => (
              <button
                key={d}
                className={`${styles.dateBtn} ${selectedDate === d ? styles.dateActive : ''}`}
                onClick={() => setSelectedDate(d)}
              >
                {formatDate(d)}
              </button>
            ))}
          </div>

          <div className={styles.cinemaFilter}>
            <button
              className={`${styles.cinemaBtn} ${!selectedCinema ? styles.cinemaActive : ''}`}
              onClick={() => setSelectedCinema('')}
            >Tất cả</button>
            {cinemas.map(c => (
              <button
                key={c.id}
                className={`${styles.cinemaBtn} ${selectedCinema === c.id ? styles.cinemaActive : ''}`}
                onClick={() => setSelectedCinema(selectedCinema === c.id ? '' : c.id)}
              >{c.name}</button>
            ))}
          </div>

          {Object.keys(grouped).length === 0 ? (
            <div className={styles.noShow}>Không có suất chiếu cho ngày này</div>
          ) : (
            <div className={styles.cinemaList}>
              {Object.values(grouped).map(({ cinema, times }) => (
                <div key={cinema.id} className={styles.cinemaBlock}>
                  <div className={styles.cinemaHeader}>
                    <strong>{cinema.name}</strong>
                    <span>{cinema.address}</span>
                  </div>
                  <div className={styles.timeSlots}>
                    {times.map(st => (
                      <button
                        key={st.id}
                        className={styles.timeBtn}
                        onClick={() => navigate(`/booking/${st.id}`)}
                        disabled={st.availableSeats === 0}
                      >
                        <span className={styles.time}>{st.time}</span>
                        <span className={styles.format}>{st.format}</span>
                        <span className={styles.seats}>{st.availableSeats} chỗ</span>
                        <span className={styles.price}>{formatPrice(st.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
