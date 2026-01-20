import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

// Auth Pages
import Login from './pages/auth/Login'

// Admin Pages
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Orders from './pages/Orders'
import Users from './pages/Users'
import Reviews from './pages/Reviews'
import FlashSales from './pages/FlashSales'
import StaticPages from './pages/StaticPages'
import FAQs from './pages/FAQs'
import Reports from './pages/Reports'
import Chat from './pages/Chat'
import Settings from './pages/Settings'
import Locations from './pages/Locations'
import SKUManagement from './pages/SKUManagement'
import BundleSKU from './pages/BundleSKU'
import Vouchers from './pages/Vouchers'

function App() {
  const { fetchAdmin, token } = useAuthStore()

  useEffect(() => {
    // Load admin from localStorage on app start
    if (token || localStorage.getItem('adminToken')) {
      fetchAdmin()
    }
  }, [fetchAdmin, token])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected Admin Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="categories" element={<Categories />} />
          <Route path="orders" element={<Orders />} />
          <Route path="users" element={<Users />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="flash-sales" element={<FlashSales />} />
          <Route path="vouchers" element={<Vouchers />} />
          <Route path="static-pages" element={<StaticPages />} />
          <Route path="faqs" element={<FAQs />} />
          <Route path="chat" element={<Chat />} />
          <Route path="chat/:id" element={<Chat />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="locations" element={<Locations />} />
          <Route path="sku-management" element={<SKUManagement />} />
          <Route path="bundle-sku" element={<BundleSKU />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

