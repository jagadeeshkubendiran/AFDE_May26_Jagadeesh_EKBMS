import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { getDashboardStats, getMostViewed, getCategoryBreakdown, getRecentArticles } from '../services/api'
import { useAuth } from '../context/AuthContext'

const STATUS_COLORS = { published: '#10b981', pending_approval: '#f59e0b', draft: '#6b7280', approved: '#3b82f6', rejected: '#ef4444', archived: '#8b5cf6' }

const statBadge = (s) => {
  const c = { published: '#10b981', pending_approval: '#f59e0b', draft: '#9ca3af', approved: '#3b82f6', rejected: '#ef4444', archived: '#8b5cf6' }
  return { background: c[s] + '20', color: c[s] || '#374151', padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [mostViewed, setMostViewed] = useState([])
  const [categories, setCategories] = useState([])
  const [recent, setRecent] = useState([])

  useEffect(() => {
    Promise.all([getDashboardStats(), getMostViewed(), getCategoryBreakdown(), getRecentArticles()])
      .then(([s, mv, cb, ra]) => {
        setStats(s.data)
        setMostViewed(mv.data)
        setCategories(cb.data)
        setRecent(ra.data)
      })
      .catch(console.error)
  }, [])

  if (!stats) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Loading dashboard...</div>

  const pieData = [
    { name: 'Published', value: stats.published },
    { name: 'Pending', value: stats.pending_approval },
    { name: 'Draft', value: stats.draft },
    { name: 'Approved', value: stats.approved },
    { name: 'Rejected', value: stats.rejected },
    { name: 'Archived', value: stats.archived },
  ].filter(d => d.value > 0)

  const cardStyle = (bg, color) => ({ background: bg, color, borderRadius: 10, padding: '18px 22px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', flex: '1 0 130px' })

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', color: '#1a1f36' }}>Welcome, {user?.name} 👋</h2>
      <p style={{ margin: '0 0 24px', color: '#6b7280', fontSize: 14 }}>Here's an overview of the knowledge base.</p>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 26 }}>
        <div style={cardStyle('#1a1f36', '#fff')}><div style={{ fontSize: 30, fontWeight: 700 }}>{stats.total_articles}</div><div style={{ fontSize: 12, opacity: 0.75, marginTop: 3 }}>Total Articles</div></div>
        <div style={cardStyle('#f0fdf4', '#16a34a')}><div style={{ fontSize: 30, fontWeight: 700 }}>{stats.published}</div><div style={{ fontSize: 12, marginTop: 3 }}>Published</div></div>
        <div style={cardStyle('#fffbeb', '#d97706')}><div style={{ fontSize: 30, fontWeight: 700 }}>{stats.pending_approval}</div><div style={{ fontSize: 12, marginTop: 3 }}>Pending Approval</div></div>
        <div style={cardStyle('#eff6ff', '#2563eb')}><div style={{ fontSize: 30, fontWeight: 700 }}>{stats.draft}</div><div style={{ fontSize: 12, marginTop: 3 }}>Drafts</div></div>
        <div style={cardStyle('#f5f3ff', '#7c3aed')}><div style={{ fontSize: 30, fontWeight: 700 }}>{stats.total_users}</div><div style={{ fontSize: 12, marginTop: 3 }}>Users</div></div>
        <div style={cardStyle('#fef2f2', '#dc2626')}><div style={{ fontSize: 30, fontWeight: 700 }}>{stats.total_comments}</div><div style={{ fontSize: 12, marginTop: 3 }}>Comments</div></div>
      </div>

      {/* Charts */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: 22, flex: '0 0 300px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>Article Status Distribution</h3>
          {pieData.length === 0 ? <div style={{ color: '#9ca3af', textAlign: 'center', padding: 30 }}>No articles yet</div> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false} fontSize={11}>
                  {pieData.map(e => <Cell key={e.name} fill={STATUS_COLORS[e.name.toLowerCase().replace(' ', '_')] || '#8884d8'} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={{ background: '#fff', borderRadius: 10, padding: 22, flex: 1, minWidth: 280, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>Articles by Category</h3>
          {categories.length === 0 ? <div style={{ color: '#9ca3af', textAlign: 'center', padding: 30 }}>No data</div> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categories} margin={{ bottom: 50 }}>
                <XAxis dataKey="category" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Most Viewed + Recent */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: 22, flex: 1, minWidth: 280, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>Most Viewed Articles</h3>
          {mostViewed.length === 0 ? <div style={{ color: '#9ca3af', padding: 16 }}>No published articles yet</div> : (
            mostViewed.map((a, i) => (
              <div key={a.article_id} onClick={() => navigate(`/articles/${a.article_id}`)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < mostViewed.length - 1 ? '1px solid #f3f4f6' : 'none', cursor: 'pointer' }}>
                <span style={{ fontSize: 11, color: '#9ca3af', width: 16 }}>{i + 1}</span>
                <span style={{ flex: 1, fontSize: 13, color: '#1a1f36' }}>{a.title}</span>
                <span style={{ fontSize: 11, color: '#6b7280' }}>👁 {a.view_count}</span>
              </div>
            ))
          )}
        </div>

        <div style={{ background: '#fff', borderRadius: 10, padding: 22, flex: 1, minWidth: 280, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 14px', fontSize: 14, color: '#1a1f36' }}>Recent Articles</h3>
          {recent.length === 0 ? <div style={{ color: '#9ca3af', padding: 16 }}>No articles yet</div> : (
            recent.map((a, i) => (
              <div key={a.article_id} onClick={() => navigate(`/articles/${a.article_id}`)} style={{ padding: '8px 0', borderBottom: i < recent.length - 1 ? '1px solid #f3f4f6' : 'none', cursor: 'pointer' }}>
                <div style={{ fontSize: 13, color: '#1a1f36', marginBottom: 3 }}>{a.title}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={statBadge(a.status)}>{a.status.replace('_', ' ')}</span>
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>by {a.author}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
