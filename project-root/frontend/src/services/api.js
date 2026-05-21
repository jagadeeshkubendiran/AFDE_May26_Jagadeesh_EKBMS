import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('ekbms_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ekbms_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)
export const getMe = () => api.get('/auth/me')

// Articles
export const getArticles = (params) => api.get('/articles/', { params })
export const getArticle = (id) => api.get(`/articles/${id}`)
export const createArticle = (data) => api.post('/articles/', data)
export const updateArticle = (id, data) => api.put(`/articles/${id}`, data)
export const deleteArticle = (id) => api.delete(`/articles/${id}`)
export const reviewArticle = (id, data) => api.post(`/articles/${id}/review`, data)
export const publishArticle = (id) => api.post(`/articles/${id}/publish`)
export const toggleBookmark = (id) => api.post(`/articles/${id}/bookmark`)
export const rateArticle = (id, rating) => api.post(`/articles/${id}/rate`, { rating })
export const getMyArticles = () => api.get('/articles/my')
export const getPendingArticles = () => api.get('/articles/pending')
export const getMyBookmarks = () => api.get('/articles/bookmarks')

// Comments
export const getComments = (articleId) => api.get(`/articles/${articleId}/comments`)
export const addComment = (articleId, data) => api.post(`/articles/${articleId}/comments`, data)
export const deleteComment = (commentId) => api.delete(`/articles/comments/${commentId}`)

// Attachments
export const getAttachments = (articleId) => api.get(`/articles/${articleId}/attachments`)
export const uploadAttachment = (articleId, formData) =>
  api.post(`/articles/${articleId}/attachments`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteAttachment = (id) => api.delete(`/articles/attachments/${id}`)

// Categories
export const getCategories = () => api.get('/categories/')
export const createCategory = (data) => api.post('/categories/', data)
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data)
export const deleteCategory = (id) => api.delete(`/categories/${id}`)

// Users
export const getUsers = () => api.get('/users/')
export const toggleUser = (id) => api.patch(`/users/${id}/toggle`)
export const changeRole = (id, role) => api.patch(`/users/${id}/role`, { role })

// Dashboard
export const getDashboardStats = () => api.get('/dashboard/stats')
export const getMostViewed = () => api.get('/dashboard/most-viewed')
export const getCategoryBreakdown = () => api.get('/dashboard/category-breakdown')
export const getRecentArticles = () => api.get('/dashboard/recent-articles')

// Analytics (ETL)
export const getAnalyticsMostViewed = () => api.get('/analytics/most-viewed-articles')
export const getAnalyticsCategoryTrends = () => api.get('/analytics/category-trends')
export const getAnalyticsKeywordStats = () => api.get('/analytics/keyword-stats')
export const getAnalyticsAuthorActivity = () => api.get('/analytics/author-activity')

export default api
