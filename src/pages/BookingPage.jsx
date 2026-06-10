import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSeats, createBooking } from '../api'
import styles from './BookingPage.module.css'

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

const SEAT_COLORS = { standard: '', couple: styles.couple, vip: styles.vip }

export default function BookingPage() {
  const { showtimeId } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [selected, setSelected] = useState([])
  const [step, setStep] = useState(1) // 1: seats, 2: info
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getSeats(showtimeId).then(r => {
      setData(r.data.data)
      setLoading(false)
    }).catch(() => {
      setError('Không tải được thông tin ghế')
      setLoading(false)
    })
  }, [showtimeId])

  const toggleSeat = (seat) => {
    if (seat.status === 'booked') return
    setSelected(prev =>
      prev.includes(seat.id)
        ? prev.filter(s => s !== seat.id)
        : [...prev, seat.id]
    )
  }

  const totalAmount = () => {
    if (!data) return 0
    return selected.reduce((sum, seatId) => {
      const s = data.seats.find(s => s.id === seatId)
      return sum + (s?.price || 0)
    }, 0)
  }

  const handleBook = async () => {
    if (!form.name || !form.email) {
      setError('Vui lòng điền đầy đủ họ tên và email')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await createBooking({
        showtimeId,
        seats: selected,
        customerName: form.name,
        customerEmail: form.email,
        customerPhone: form.phone,
      })
      navigate(`/confirmation/${res.data.data.id}`)
    } catch (e) {
      setError(e.response?.data?.error || 'Đặt vé thất bại, vui lòng thử lại')
      setSubmitting(false)
    }
  }

  if (loading) return <div className={styles.loading}><div className={styles.spinner} /></div>

  const { showtime, seats } = data
  const rows = [...new Set(seats.map(s => s.row))].sort()

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.header}>
          <button className="btn-ghost" onClick={() => navigate(-1)}>← Quay lại</button>
          <div className={styles.movieInfo}>
            <strong>{showtime.movie?.title}</strong>
            <span>{showtime.cinema?.name} · {showtime.date} {showtime.time} · {showtime.hall} · {showtime.format}</span>
          </div>
        </div>

        <div className={styles.layout}>
          {/* Left: Seat map */}
          <div className={styles.seatSection}>
            {step === 1 ? (
              <>
                <div className={styles.screen}>MÀN HÌNH</div>

                <div className={styles.seatMap}>
                  {rows.map(row => (
                    <div key={row} className={styles.seatRow}>
                      <span className={styles.rowLabel}>{row}</span>
                      {seats.filter(s => s.row === row).map(seat => (
                        <button
                          key={seat.id}
                          title={`${seat.id} — ${formatPrice(seat.price)}`}
                          className={`${styles.seat} ${SEAT_COLORS[seat.type]} ${seat.status === 'booked' ? styles.booked : ''} ${selected.includes(seat.id) ? styles.seatSelected : ''}`}
                          onClick={() => toggleSeat(seat)}
                          disabled={seat.status === 'booked'}
                        >
                          {seat.col}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                <div className={styles.legend}>
                  <span><span className={styles.legendDot} />Ghế thường</span>
                  <span><span className={`${styles.legendDot} ${styles.couple}`} />Ghế đôi</span>
                  <span><span className={`${styles.legendDot} ${styles.vip}`} />VIP</span>
                  <span><span className={`${styles.legendDot} ${styles.booked}`} />Đã đặt</span>
                  <span><span className={`${styles.legendDot} ${styles.seatSelected}`} />Đang chọn</span>
                </div>
              </>
            ) : (
              <div className={styles.formSection}>
                <h3>Thông tin đặt vé</h3>
                {error && <div className={styles.error}>{error}</div>}
                <div className={styles.formGroup}>
                  <label>Họ và tên *</label>
                  <input
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Số điện thoại</label>
                  <input
                    type="tel"
                    placeholder="0912 345 678"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right: Summary */}
          <div className={styles.summary}>
            <h3>Tóm tắt đặt vé</h3>
            <div className={styles.summaryRow}>
              <span>Phim</span>
              <strong>{showtime.movie?.title}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Rạp</span>
              <strong>{showtime.cinema?.name}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Ngày</span>
              <strong>{showtime.date}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Suất</span>
              <strong>{showtime.time} · {showtime.format}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Phòng chiếu</span>
              <strong>{showtime.hall}</strong>
            </div>
            <div className={styles.divider} />
            <div className={styles.summaryRow}>
              <span>Ghế đã chọn</span>
              <strong>{selected.length > 0 ? selected.join(', ') : '—'}</strong>
            </div>
            <div className={`${styles.summaryRow} ${styles.totalRow}`}>
              <span>Tổng tiền</span>
              <strong className={styles.total}>{formatPrice(totalAmount())}</strong>
            </div>

            {error && step === 1 && <div className={styles.error}>{error}</div>}

            {step === 1 ? (
              <button
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                disabled={selected.length === 0}
                onClick={() => setStep(2)}
              >
                Tiếp tục →
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                <button
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={handleBook}
                  disabled={submitting}
                >
                  {submitting ? 'Đang xử lý...' : '🎟 Xác nhận đặt vé'}
                </button>
                <button className="btn-ghost" onClick={() => setStep(1)}>← Chọn lại ghế</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
