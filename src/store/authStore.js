import { create } from 'zustand'
import { getMe } from '../services/adminApi'

// Load initial state from localStorage
const loadStoredAuth = () => {
  try {
    const token = localStorage.getItem('adminToken')
    const refreshToken = localStorage.getItem('adminRefreshToken')
    const storedAdmin = localStorage.getItem('admin')
    
    return {
      token: token || null,
      refreshToken: refreshToken || null,
      admin: storedAdmin ? JSON.parse(storedAdmin) : null,
      isAuthenticated: !!token,
    }
  } catch (error) {
    return {
      token: null,
      refreshToken: null,
      admin: null,
      isAuthenticated: false,
    }
  }
}

const initialState = loadStoredAuth()

export const useAuthStore = create((set, get) => ({
  admin: initialState.admin,
  token: initialState.token,
  refreshToken: initialState.refreshToken,
  isAuthenticated: initialState.isAuthenticated,
  isLoading: false,

  setAuth: (admin, token, refreshToken) => {
    set({
      admin,
      token,
      refreshToken,
      isAuthenticated: !!token,
    })
    
    // Save to localStorage
    if (token) {
      localStorage.setItem('adminToken', token)
    } else {
      localStorage.removeItem('adminToken')
    }
    
    if (refreshToken) {
      localStorage.setItem('adminRefreshToken', refreshToken)
    } else {
      localStorage.removeItem('adminRefreshToken')
    }
    
    if (admin) {
      localStorage.setItem('admin', JSON.stringify(admin))
    } else {
      localStorage.removeItem('admin')
    }
  },

  setAdmin: (admin) => {
    set({ admin })
    if (admin) {
      localStorage.setItem('admin', JSON.stringify(admin))
    } else {
      localStorage.removeItem('admin')
    }
  },

  setIsAuthenticated: (isAuthenticated) => {
    set({ isAuthenticated })
  },

  logout: async () => {
    try {
      await get().logoutRequest()
    } catch (error) {
      // Continue with logout even if request fails
    } finally {
      set({
        admin: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      })
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminRefreshToken')
      localStorage.removeItem('admin')
    }
  },

  logoutRequest: async () => {
    const { logout } = await import('../services/adminApi')
    return logout()
  },

  fetchAdmin: async () => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      set({ isAuthenticated: false, admin: null })
      localStorage.removeItem('admin')
      return
    }

    set({ isLoading: true })
    try {
      const response = await getMe()
      const adminData = response.data.data
      set({
        admin: adminData,
        isAuthenticated: true,
        isLoading: false,
      })
      localStorage.setItem('admin', JSON.stringify(adminData))
    } catch (error) {
      set({
        isAuthenticated: false,
        admin: null,
        isLoading: false,
      })
      localStorage.removeItem('adminToken')
      localStorage.removeItem('adminRefreshToken')
      localStorage.removeItem('admin')
    }
  },
}))

