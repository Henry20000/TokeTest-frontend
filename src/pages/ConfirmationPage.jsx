import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getBooking } from '../api'
import styles from './ConfirmationPage.module.css'

function formatPrice(p) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
}

export default function ConfirmationPage() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getBooking(bookingId).then(r => {
      setBooking(r.data.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [bookingId])

  if (loading) return <div className={styles.center}><div className={styles.spinner} /></div>
  if (!booking) return <div className={styles.center}>Không tìm thấy vé</div>

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.card}>
          <div className={styles.icon}>✅</div>
          <h1 className={styles.title}>Đặt Vé Thành Công!</h1>
          <p className={styles.subtitle}>Mã đặt vé của bạn là</p>
          <div className={styles.bookingId}>{booking.id}</div>

          <div className={styles.ticket}>
            <div className={styles.ticketLeft}>
              <img src={booking.movie?.poster} alt={booking.movie?.title} className={styles.poster} />
            </div>
            <div className={styles.ticketRight}>
              <h2>{booking.movie?.title}</h2>
              <div className={styles.details}>
                <div><span>Rạp chiếu</span><strong>{booking.cinema?.name}</strong></div>
                <div><span>Địa chỉ</span><strong>{booking.cinema?.address}</strong></div>
                <div><span>Ngày</span><strong>{booking.showtime?.date}</strong></div>
                <div><span>Suất chiếu</span><strong>{booking.showtime?.time} · {booking.showtime?.format}</strong></div>
                <div><span>Phòng</span><strong>{booking.showtime?.hall}</strong></div>
                <div><span>Ghế</span><strong>{booking.seats?.join(', ')}</strong></div>
                <div><span>Khách hàng</span><strong>{booking.customerName}</strong></div>
                <div><span>Email</span><strong>{booking.customerEmail}</strong></div>
              </div>
              <div className={styles.total}>
                Tổng tiền: <span>{formatPrice(booking.totalAmount)}</span>
              </div>
            </div>
            <div className={styles.notch} />
          </div>

          <p className={styles.note}>
            Thông tin xác nhận đã được gửi đến <strong>{booking.customerEmail}</strong>.<br/>
            Vui lòng mang mã đặt vé khi đến rạp.
          </p>

          <div className={styles.actions}>
            <Link to="/" className="btn-primary">Tiếp tục đặt vé</Link>
            <Link to="/my-tickets" className="btn-ghost">Xem vé của tôi</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
