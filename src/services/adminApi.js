import api from './api'

// Auth
export const login = (data) => api.post('/api/admin/auth/login', data)
export const getMe = () => api.get('/api/admin/me')
export const logout = () => api.post('/api/admin/auth/logout')
export const updateProfile = (data) => api.put('/api/admin/profile', data)
export const changePassword = (data) => api.patch('/api/admin/profile/password', data)

// Dashboard
export const getDashboard = (params) => api.get('/api/admin/dashboard', { params })
export const getDashboardRevenue = (params) => api.get('/api/admin/dashboard/revenue', { params })
export const getTopProducts = (params) => api.get('/api/admin/dashboard/top-products', { params })
export const getTopCategories = (params) => api.get('/api/admin/dashboard/top-categories', { params })
export const getRecentOrders = (params) => api.get('/api/admin/dashboard/recent-orders', { params })
export const getLowStock = (params) => api.get('/api/admin/dashboard/low-stock', { params })
export const getCustomers = (params) => api.get('/api/admin/dashboard/customers', { params })
export const getActivityLog = (params) => api.get('/api/admin/dashboard/activity-log', { params })

// Products
export const getProducts = (params) => api.get('/api/admin/products', { params })
export const getProduct = (id) => api.get(`/api/admin/products/${id}`)
export const createProduct = (data) => api.post('/api/admin/products', data)
export const updateProduct = (id, data) => api.put(`/api/admin/products/${id}`, data)
export const updateProductStock = (id, data) => api.patch(`/api/admin/products/${id}/stock`, data)
export const updateProductStatus = (id, data) => api.patch(`/api/admin/products/${id}/status`, data)
export const deleteProduct = (id) => api.delete(`/api/admin/products/${id}`)

// Categories
export const getCategories = (params) => api.get('/api/admin/categories', { params })
export const getCategory = (id) => api.get(`/api/admin/categories/${id}`)
export const createCategory = (data) => api.post('/api/admin/categories', data)
export const updateCategory = (id, data) => api.put(`/api/admin/categories/${id}`, data)
export const updateCategoryStatus = (id, data) => api.patch(`/api/admin/categories/${id}/status`, data)
export const deleteCategory = (id) => api.delete(`/api/admin/categories/${id}`)
export const bulkDeleteCategories = (data) => api.post('/api/admin/categories/bulk-delete', data)

// Orders
export const getOrders = (params) => api.get('/api/admin/orders', { params })
export const getOrder = (id) => api.get(`/api/admin/orders/${id}`)
export const getOrderStatistics = (params) => api.get('/api/admin/orders/statistics', { params })
export const exportOrders = (params) => api.get('/api/admin/orders/export', { params, responseType: 'blob' })
export const updateOrderStatus = (id, data) => api.patch(`/api/admin/orders/${id}/status`, data)
export const updateOrderPaymentStatus = (id, data) => api.patch(`/api/admin/orders/${id}/payment-status`, data)
export const updateOrderShipping = (id, data) => api.patch(`/api/admin/orders/${id}/shipping`, data)
export const cancelOrder = (id) => api.post(`/api/admin/orders/${id}/cancel`)
export const getOrderTimeline = (id) => api.get(`/api/admin/orders/${id}/timeline`)
export const addOrderNote = (id, data) => api.post(`/api/admin/orders/${id}/notes`, data)

// Users
export const getUsers = (params) => api.get('/api/admin/users', { params })
export const getUser = (id) => api.get(`/api/admin/users/${id}`)
export const createUser = (data) => api.post('/api/admin/users', data)
export const updateUser = (id, data) => api.put(`/api/admin/users/${id}`, data)
export const updateUserStatus = (id, data) => api.patch(`/api/admin/users/${id}/status`, data)
export const resetUserPassword = (id, data) => api.post(`/api/admin/users/${id}/reset-password`, data)
export const deleteUser = (id) => api.delete(`/api/admin/users/${id}`)
export const getUserOrders = (id, params) => api.get(`/api/admin/users/${id}/orders`, { params })
export const getUserReviews = (id, params) => api.get(`/api/admin/users/${id}/reviews`, { params })
export const exportUsers = (params) => api.get('/api/admin/users/export', { params, responseType: 'blob' })

// Reviews
export const getReviews = (params) => api.get('/api/admin/reviews', { params })
export const getReviewStatistics = (params) => api.get('/api/admin/reviews/statistics', { params })
export const getReview = (id) => api.get(`/api/admin/reviews/${id}`)
export const updateReviewStatus = (id, data) => api.patch(`/api/admin/reviews/${id}/status`, data)
export const replyReview = (id, data) => api.post(`/api/admin/reviews/${id}/reply`, data)
export const updateReviewReply = (id, data) => api.put(`/api/admin/reviews/${id}/reply`, data)
export const deleteReviewReply = (id) => api.delete(`/api/admin/reviews/${id}/reply`)
export const deleteReview = (id) => api.delete(`/api/admin/reviews/${id}`)
export const bulkUpdateReviews = (data) => api.post('/api/admin/reviews/bulk-update', data)

// Flash Sales
export const getFlashSales = (params) => api.get('/api/admin/flash-sales', { params })
export const getFlashSale = (id) => api.get(`/api/admin/flash-sales/${id}`)
export const createFlashSale = (data) => api.post('/api/admin/flash-sales', data)
export const updateFlashSale = (id, data) => api.put(`/api/admin/flash-sales/${id}`, data)
export const deleteFlashSale = (id) => api.delete(`/api/admin/flash-sales/${id}`)
export const addFlashSaleProducts = (id, data) => api.post(`/api/admin/flash-sales/${id}/products`, data)
export const updateFlashSaleProduct = (id, productId, data) => api.put(`/api/admin/flash-sales/${id}/products/${productId}`, data)
export const removeFlashSaleProduct = (id, productId) => api.delete(`/api/admin/flash-sales/${id}/products/${productId}`)
export const bulkAddFlashSaleProducts = (id, data) => api.post(`/api/admin/flash-sales/${id}/products/bulk-add`, data)
export const getFlashSaleStatistics = (id, params) => api.get(`/api/admin/flash-sales/${id}/statistics`, { params })
export const activateFlashSale = (id) => api.post(`/api/admin/flash-sales/${id}/activate`)
export const deactivateFlashSale = (id) => api.post(`/api/admin/flash-sales/${id}/deactivate`)

// Static Pages
export const getStaticPages = (params) => api.get('/api/admin/static-pages', { params })
export const getStaticPage = (id) => api.get(`/api/admin/static-pages/${id}`)
export const createStaticPage = (data) => api.post('/api/admin/static-pages', data)
export const updateStaticPage = (id, data) => api.put(`/api/admin/static-pages/${id}`, data)
export const updateStaticPageStatus = (id, data) => api.patch(`/api/admin/static-pages/${id}/status`, data)
export const deleteStaticPage = (id) => api.delete(`/api/admin/static-pages/${id}`)
export const bulkDeleteStaticPages = (data) => api.post('/api/admin/static-pages/bulk-delete', data)
export const cloneStaticPage = (id) => api.post(`/api/admin/static-pages/${id}/clone`)
export const getStaticPageRevisions = (id) => api.get(`/api/admin/static-pages/${id}/revisions`)
export const restoreStaticPageRevision = (id, revisionId) => api.post(`/api/admin/static-pages/${id}/revisions/${revisionId}/restore`)

// FAQs
export const getFAQs = (params) => api.get('/api/admin/static-pages/faq', { params })
export const getFAQCategories = () => api.get('/api/admin/static-pages/faq/categories')
export const getFAQStatistics = () => api.get('/api/admin/static-pages/faq/statistics')
export const getFAQ = (id) => api.get(`/api/admin/static-pages/faq/${id}`)
export const createFAQ = (data) => api.post('/api/admin/static-pages/faq', data)
export const updateFAQ = (id, data) => api.put(`/api/admin/static-pages/faq/${id}`, data)
export const reorderFAQs = (data) => api.post('/api/admin/static-pages/faq/reorder', data)
export const deleteFAQ = (id) => api.delete(`/api/admin/static-pages/faq/${id}`)

// Reports
export const getSalesReport = (params) => api.get('/api/admin/reports/sales', { params })
export const getProductsReport = (params) => api.get('/api/admin/reports/products', { params })
export const getCustomersReport = (params) => api.get('/api/admin/reports/customers', { params })
export const getInventoryReport = (params) => api.get('/api/admin/reports/inventory', { params })
export const getRevenueByCategory = (params) => api.get('/api/admin/reports/revenue-by-category', { params })
export const getRevenueByRegion = (params) => api.get('/api/admin/reports/revenue-by-region', { params })
export const getPaymentMethodsReport = (params) => api.get('/api/admin/reports/payment-methods', { params })
export const getShippingMethodsReport = (params) => api.get('/api/admin/reports/shipping-methods', { params })
export const getAbandonedCartsReport = (params) => api.get('/api/admin/reports/abandoned-carts', { params })
export const getConversionFunnelReport = (params) => api.get('/api/admin/reports/conversion-funnel', { params })
export const getCustomerRetentionReport = (params) => api.get('/api/admin/reports/customer-retention', { params })
export const exportReport = (params) => api.get('/api/admin/reports/export', { params, responseType: 'blob' })
export const scheduleReport = (data) => api.post('/api/admin/reports/schedule', data)
export const getReportSchedules = (params) => api.get('/api/admin/reports/schedules', { params })
export const deleteReportSchedule = (id) => api.delete(`/api/admin/reports/schedules/${id}`)

// Settings
export const getSettings = () => api.get('/api/admin/settings')
export const updateGeneralSettings = (data) => api.put('/api/admin/settings/general', data)
export const updatePaymentSettings = (data) => api.put('/api/admin/settings/payment', data)
export const updateShippingSettings = (data) => api.put('/api/admin/settings/shipping', data)
export const updateEmailSettings = (data) => api.put('/api/admin/settings/email', data)
export const updateStorageSettings = (data) => api.put('/api/admin/settings/storage', data)
export const testEmail = (data) => api.post('/api/admin/settings/email/test', data)
export const updateNotificationSettings = (data) => api.put('/api/admin/settings/notification', data)
export const getAdmins = (params) => api.get('/api/admin/settings/admins', { params })
export const createAdmin = (data) => api.post('/api/admin/settings/admins', data)
export const updateAdmin = (id, data) => api.put(`/api/admin/settings/admins/${id}`, data)
export const deleteAdmin = (id) => api.delete(`/api/admin/settings/admins/${id}`)
export const clearCache = () => api.post('/api/admin/settings/cache/clear')

// Bulk Operations
export const exportProducts = (params) => api.get('/api/admin/products/export', { params, responseType: 'blob' })
export const bulkImportProducts = (data) => api.post('/api/admin/products/bulk-import', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const bulkUpdateProducts = (data) => api.post('/api/admin/products/bulk-update', data)
export const downloadImportTemplate = () => api.get('/api/admin/products/import-template')
export const bulkDeleteProducts = (data) => api.post('/api/admin/products/bulk-delete', data)
export const bulkUpdateStock = (data) => api.post('/api/admin/products/bulk-update-stock', data)
export const bulkUpdatePrice = (data) => api.post('/api/admin/products/bulk-update-price', data)
export const bulkUpdateCategories = (data) => api.post('/api/admin/products/bulk-update-categories', data)
export const bulkUpdateStatus = (data) => api.post('/api/admin/products/bulk-update-status', data)
export const validateImport = (data) => api.post('/api/admin/products/validate-import', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const getImportHistory = (params) => api.get('/api/admin/products/import-history', { params })
export const getImportDetail = (id) => api.get(`/api/admin/products/import-history/${id}`)

// Locations
export const getProvinces = (params) => api.get('/api/admin/locations/provinces', { params })
export const getProvince = (id) => api.get(`/api/admin/locations/provinces/${id}`)
export const createProvince = (data) => api.post('/api/admin/locations/provinces', data)
export const updateProvince = (id, data) => api.put(`/api/admin/locations/provinces/${id}`, data)
export const deleteProvince = (id) => api.delete(`/api/admin/locations/provinces/${id}`)
export const setProvinceProvider = (id, data) => api.post(`/api/admin/locations/provinces/${id}/providers`, data)
export const removeProvinceProvider = (provinceId, providerId) => api.delete(`/api/admin/locations/provinces/${provinceId}/providers/${providerId}`)
export const getCities = (params) => api.get('/api/admin/locations/cities', { params })
export const getCity = (id) => api.get(`/api/admin/locations/cities/${id}`)
export const createCity = (data) => api.post('/api/admin/locations/cities', data)
export const updateCity = (id, data) => api.put(`/api/admin/locations/cities/${id}`, data)
export const deleteCity = (id) => api.delete(`/api/admin/locations/cities/${id}`)
export const setCityProvider = (id, data) => api.post(`/api/admin/locations/cities/${id}/providers`, data)
export const getDistricts = (params) => api.get('/api/admin/locations/districts', { params })
export const getDistrict = (id) => api.get(`/api/admin/locations/districts/${id}`)
export const createDistrict = (data) => api.post('/api/admin/locations/districts', data)
export const updateDistrict = (id, data) => api.put(`/api/admin/locations/districts/${id}`, data)
export const deleteDistrict = (id) => api.delete(`/api/admin/locations/districts/${id}`)
export const setDistrictProvider = (id, data) => api.post(`/api/admin/locations/districts/${id}/providers`, data)
export const getProviders = (params) => api.get('/api/admin/locations/providers', { params })
export const createProvider = (data) => api.post('/api/admin/locations/providers', data)
export const updateProvider = (id, data) => api.put(`/api/admin/locations/providers/${id}`, data)
export const bulkImportLocations = (data) => api.post('/api/admin/locations/import', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})

// Bundles
export const getBundles = (params) => api.get('/api/admin/bundles', { params })
export const getBundle = (id) => api.get(`/api/admin/bundles/${id}`)
export const createBundle = (data) => api.post('/api/admin/bundles', data)
export const updateBundle = (id, data) => api.put(`/api/admin/bundles/${id}`, data)
export const deleteBundle = (id) => api.delete(`/api/admin/bundles/${id}`)

// Chat
export const getConversations = (params) => api.get('/api/admin/chat', { params })
export const getConversation = (id) => api.get(`/api/admin/chat/${id}`)
export const sendMessage = (id, data) => api.post(`/api/admin/chat/${id}/message`, data)
export const closeConversation = (id) => api.post(`/api/admin/chat/${id}/close`)

// Vouchers
export const getVouchers = (params) => api.get('/api/admin/vouchers', { params })
export const getVoucher = (id) => api.get(`/api/admin/vouchers/${id}`)
export const createVoucher = (data) => api.post('/api/admin/vouchers', data)
export const updateVoucher = (id, data) => api.put(`/api/admin/vouchers/${id}`, data)
export const updateVoucherStatus = (id, data) => api.patch(`/api/admin/vouchers/${id}/status`, data)
export const deleteVoucher = (id) => api.delete(`/api/admin/vouchers/${id}`)

// Files
export const uploadFile = (file, options = {}) => {
  const formData = new FormData()
  formData.append('file', file)
  if (options.fileName) formData.append('file_name', options.fileName)
  if (options.folder) formData.append('folder', options.folder)
  if (options.storageType) formData.append('storage_type', options.storageType)
  
  return api.post('/api/admin/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
export const deleteFile = (id) => api.delete(`/api/admin/files/${id}`)
export const getFile = (id) => api.get(`/api/files/${id}`)

