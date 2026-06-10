import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({ baseURL: BASE_URL })

export const getMovies = (params) => api.get('/movies', { params })
export const getMovie = (id) => api.get(`/movies/${id}`)
export const getCinemas = () => api.get('/cinemas')
export const getShowtimes = (params) => api.get('/showtimes', { params })
export const getSeats = (showtimeId) => api.get(`/showtimes/${showtimeId}/seats`)
export const createBooking = (data) => api.post('/bookings', data)
export const getBooking = (id) => api.get(`/bookings/${id}`)
export const getBookingsByEmail = (email) => api.get('/bookings', { params: { email } })

export default api
