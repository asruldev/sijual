import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://siapi.asrul.dev'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor untuk menambahkan token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor untuk handle error
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Jika token expired, coba refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('adminRefreshToken')
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/api/admin/auth/refresh`, {
            refreshToken,
          })

          const { token, refreshToken: newRefreshToken, admin } = response.data.data
          localStorage.setItem('adminToken', token)
          localStorage.setItem('adminRefreshToken', newRefreshToken)
          
          if (admin) {
            localStorage.setItem('admin', JSON.stringify(admin))
          }

          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, logout admin
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminRefreshToken')
        localStorage.removeItem('admin')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api

