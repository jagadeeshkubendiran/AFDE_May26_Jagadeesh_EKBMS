import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getArticles, getCategories, getMyBookmarks } from '../services/api'
import { useAuth } from '../context/AuthContext'

const statusBadge = (s) => {
  const c = { published: { bg: '#f0fdf4', color: '#16a34a' }, pending_approval: { bg: '#fffbeb', color: '#d97706' }, draft: { bg: '#f9fafb', color: '#4b5563' }, approved: { bg: '#eff6ff', color: '#2563eb' }, rejected: { bg: '#fef2f2', color: '#dc2626' }, archived: { bg: '#f5f3ff', color: '#7c3aed' } }
  const x = c[s] || { bg: '#f3f4f6', color: '#374151' }
  return { background: x.bg, color: x.color, padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }
}

export default function ArticleList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [filters, setFilters] = useState({ status: '', category_id: '', q: '', sort: 'latest' })
  const [searchInput, setSearchInput] = useState('')

  const fetchData = async (overrides = {}) => {
    setLoading(true)
    const params = { ...filters, ...overrides }
    Object.keys(params).forEach(k => { if (!params[k]) delete params[k] })
    try {
      let res
      if (tab === 'bookmarks') {
        res = await getMyBookmarks()
      } else if (tab === 'mine') {
        res = await getArticles({ ...params, author_id: user.id })
      } else {
        res = await getArticles(params)
      }
      setArticles(res.data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { getCategories().then(r => setCategories(r.data)).catch(() => {}) }, [])
  useEffect(() => { fetchData() }, [tab, filters])

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  const tabStyle = (active) => ({
    padding: '7px 16px', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: active ? 600 : 400,
    background: active ? '#2563eb' : '#f3f4f6', color: active ? '#fff' : '#374151',
  })
  const sel = { border: '1px solid #d1d5db', borderRadius: 6, padding: '7px 10px', fontSize: 13, background: '#fff' }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0, color: '#1a1f36', fontSize: 22 }}>Knowledge Base</h2>
        {['admin', 'author'].includes(user?.role) && (
          <button onClick={() => navigate('/articles/new')} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
            + New Article
          </button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button style={tabStyle(tab === 'all')} onClick={() => setTab('all')}>All Articles</button>
        {['admin', 'author'].includes(user?.role) && <button style={tabStyle(tab === 'mine')} onClick={() => setTab('mine')}>My Articles</button>}
        <button style={tabStyle(tab === 'bookmarks')} onClick={() => setTab('bookmarks')}>⭐ Bookmarks</button>
      </div>

      {/* Filters */}
      <div style={{ background: '#fff', borderRadius: 10, padding: '14px 18px', marginBottom: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <form onSubmit={e => { e.preventDefault(); setFilter('q', searchInput) }} style={{ display: 'flex', gap: 8, flex: 1, minWidth: 200 }}>
          <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search articles..."
            style={{ ...sel, flex: 1 }} />
          <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13 }}>Search</button>
          {filters.q && <button type="button" onClick={() => { setFilter('q', ''); setSearchInput('') }} style={{ background: '#f3f4f6', border: 'none', borderRadius: 6, padding: '7px 12px', cursor: 'pointer', fontSize: 13 }}>Clear</button>}
        </form>
        {tab !== 'bookmarks' && <>
          <select value={filters.status} onChange={e => setFilter('status', e.target.value)} style={sel}>
            <option value="">All Statuses</option>
            {['draft', 'pending_approval', 'approved', 'rejected', 'published', 'archived'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          <select value={filters.category_id} onChange={e => setFilter('category_id', e.target.value)} style={sel}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={filters.sort} onChange={e => setFilter('sort', e.target.value)} style={sel}>
            <option value="latest">Latest</option>
            <option value="popular">Most Popular</option>
          </select>
        </>}
      </div>

      {/* Article Cards */}
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Loading...</div>
      ) : articles.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 10, padding: 48, textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          No articles found.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 16 }}>
          {articles.map(a => (
            <div key={a.id} onClick={() => navigate(`/articles/${a.article_id}`)}
              style={{ background: '#fff', borderRadius: 10, padding: 20, cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: '1px solid #f3f4f6', transition: 'box-shadow 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.12)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.08)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>{a.article_id}</span>
                <span style={statusBadge(a.status)}>{a.status.replace('_', ' ')}</span>
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 15, color: '#1a1f36', lineHeight: 1.4 }}>{a.title}</h3>
              {a.summary && <p style={{ margin: '0 0 10px', fontSize: 13, color: '#6b7280', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.summary}</p>}
              {a.tags && <div style={{ marginBottom: 10 }}>{a.tags.split(',').filter(Boolean).map(t => <span key={t} style={{ background: '#eff6ff', color: '#2563eb', padding: '1px 8px', borderRadius: 10, fontSize: 11, marginRight: 4 }}>{t.trim()}</span>)}</div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af', borderTop: '1px solid #f3f4f6', paddingTop: 10, marginTop: 4 }}>
                <span>by {a.author?.name || 'Unknown'}</span>
                <span style={{ display: 'flex', gap: 10 }}>
                  {a.avg_rating && <span>⭐ {a.avg_rating}</span>}
                  <span>💬 {a.comment_count || 0}</span>
                  <span>👁 {a.view_count}</span>
                  {a.is_bookmarked && <span>🔖</span>}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
