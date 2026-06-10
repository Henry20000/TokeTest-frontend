import { useState } from 'react'
import { getBookingsByEmail } from '../api'
import styles from './MyTicketsPage.module.css'

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

export default function MyTicketsPage() {
  const [email, setEmail] = useState('')
  const [bookings, setBookings] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const search = async () => {
    if (!email) return
    setLoading(true)
    try {
      const r = await getBookingsByEmail(email)
      setBookings(r.data.data)
      setSearched(true)
    } catch {
      setBookings([])
      setSearched(true)
    }
    setLoading(false)
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 className={styles.title}>Vé Của Tôi</h1>

        <div className={styles.searchBox}>
          <input
            type="email"
            placeholder="Nhập email để tìm vé..."
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
            className={styles.input}
          />
          <button className="btn-primary" onClick={search} disabled={loading}>
            {loading ? 'Đang tìm...' : 'Tìm kiếm'}
          </button>
        </div>

        {searched && (
          bookings.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>🎟</div>
              <p>Không tìm thấy vé nào với email này</p>
            </div>
          ) : (
            <div className={styles.list}>
              <p className={styles.count}>{bookings.length} vé tìm thấy</p>
              {bookings.map(b => (
                <div key={b.id} className={styles.ticket}>
                  <img src={b.movie?.poster} alt={b.movie?.title} className={styles.poster} />
                  <div className={styles.info}>
                    <div className={styles.ticketId}>{b.id}</div>
                    <h3>{b.movie?.title}</h3>
                    <div className={styles.meta}>
                      <span>📍 {b.cinema?.name}</span>
                      <span>📅 {b.showtime?.date} lúc {b.showtime?.time}</span>
                      <span>🎭 {b.showtime?.hall} · {b.showtime?.format}</span>
                      <span>💺 {b.seats?.join(', ')}</span>
                    </div>
                    <div className={styles.total}>{formatPrice(b.totalAmount)}</div>
                  </div>
                  <div className={`${styles.status} ${styles[b.status]}`}>{b.status === 'confirmed' ? 'Đã xác nhận' : b.status}</div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
