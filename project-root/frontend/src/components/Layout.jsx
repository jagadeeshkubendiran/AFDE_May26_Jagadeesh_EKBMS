import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roleBadge = (role) => {
  const colors = { admin: '#dc2626', author: '#2563eb', reviewer: '#7c3aed', employee: '#059669' }
  return { background: colors[role] || '#6b7280', color: '#fff', padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: '📊', roles: null },
    { to: '/articles', label: 'Knowledge Base', icon: '📚', roles: null },
    { to: '/articles/new', label: 'New Article', icon: '✏️', roles: ['admin', 'author'] },
    { to: '/approval', label: 'Approval Queue', icon: '✅', roles: ['admin', 'reviewer'] },
    { to: '/categories', label: 'Categories', icon: '🗂️', roles: ['admin'] },
    { to: '/users', label: 'User Management', icon: '👥', roles: ['admin'] },
    { to: '/analytics', label: 'ETL Analytics', icon: '📈', roles: ['admin', 'reviewer'] },
  ].filter(item => !item.roles || item.roles.includes(user?.role))

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif', background: '#f0f2f5' }}>
      <aside style={{ width: 230, background: '#1a1f36', color: '#fff', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '24px 20px 18px', borderBottom: '1px solid #2d3258' }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>📖 EKBMS</div>
          <div style={{ fontSize: 11, color: '#8b8fa8', marginTop: 3 }}>Enterprise Knowledge Base</div>
        </div>
        <nav style={{ flex: 1, padding: '14px 0' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px',
                color: isActive ? '#fff' : '#9ca3af',
                background: isActive ? '#2563eb' : 'transparent',
                textDecoration: 'none', fontSize: 14,
                borderRadius: '0 6px 6px 0', marginRight: 12,
              })}
            >
              <span>{item.icon}</span><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '16px 20px', borderTop: '1px solid #2d3258' }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{user?.name}</div>
          <div style={{ marginBottom: 10 }}><span style={roleBadge(user?.role)}>{user?.role}</span></div>
          <button onClick={() => { logout(); navigate('/login') }} style={{ background: '#374151', color: '#d1d5db', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontSize: 12, width: '100%' }}>
            Sign Out
          </button>
        </div>
      </aside>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
        <header style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '14px 28px' }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: '#1a1f36' }}>Enterprise Knowledge Base Management System</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>Phase 1 & Phase 2 — Centralized Knowledge Repository with ETL Analytics</div>
        </header>
        <main style={{ padding: 28, flex: 1 }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
