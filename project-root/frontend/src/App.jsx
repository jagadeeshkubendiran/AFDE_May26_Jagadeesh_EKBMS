import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ArticleList from './pages/ArticleList'
import ArticleCreate from './pages/ArticleCreate'
import ArticleDetail from './pages/ArticleDetail'
import ApprovalQueue from './pages/ApprovalQueue'
import CategoryManagement from './pages/CategoryManagement'
import UserManagement from './pages/UserManagement'
import Analytics from './pages/Analytics'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="articles" element={<ArticleList />} />
            <Route path="articles/new" element={<ProtectedRoute roles={["admin", "author"]}><ArticleCreate /></ProtectedRoute>} />
            <Route path="articles/:articleId" element={<ArticleDetail />} />
            <Route path="articles/:articleId/edit" element={<ProtectedRoute roles={["admin", "author"]}><ArticleCreate /></ProtectedRoute>} />
            <Route path="approval" element={<ProtectedRoute roles={["admin", "reviewer"]}><ApprovalQueue /></ProtectedRoute>} />
            <Route path="categories" element={<ProtectedRoute roles={["admin"]}><CategoryManagement /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute roles={["admin"]}><UserManagement /></ProtectedRoute>} />
            <Route path="analytics" element={<ProtectedRoute roles={["admin", "reviewer"]}><Analytics /></ProtectedRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
