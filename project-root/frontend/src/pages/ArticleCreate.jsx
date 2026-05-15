import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createArticle, updateArticle, getArticle, getCategories } from '../services/api'
import { useAuth } from '../context/AuthContext'

const inp = { width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, color: '#374151', boxSizing: 'border-box' }
const lbl = { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }

export default function ArticleCreate() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { articleId } = useParams()
  const isEdit = Boolean(articleId)

  const [form, setForm] = useState({ title: '', summary: '', content: '', category_id: '', tags: '', status: 'draft' })
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getCategories().then(r => setCategories(r.data)).catch(() => {})
    if (isEdit) {
      getArticle(articleId).then(r => {
        const a = r.data
        setForm({ title: a.title, summary: a.summary || '', content: a.content, category_id: a.category_id || '', tags: a.tags || '', status: a.status })
      }).catch(() => navigate('/articles'))
    }
  }, [articleId])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e, submitStatus) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) { setError('Title and content are required'); return }
    setError('')
    setSaving(true)
    const payload = { ...form, category_id: form.category_id ? parseInt(form.category_id) : null, status: submitStatus || form.status }
    try {
      if (isEdit) {
        await updateArticle(articleId, payload)
        navigate(`/articles/${articleId}`)
      } else {
        const res = await createArticle(payload)
        navigate(`/articles/${res.data.article_id}`)
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Save failed')
      setSaving(false)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => navigate(-1)} style={{ background: '#f3f4f6', border: 'none', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 13 }}>← Back</button>
        <h2 style={{ margin: 0, color: '#1a1f36', fontSize: 22 }}>{isEdit ? 'Edit Article' : 'New Article'}</h2>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, padding: 32, maxWidth: 800, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
        {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 6, marginBottom: 18, fontSize: 13 }}>{error}</div>}

        <form onSubmit={e => handleSubmit(e, null)}>
          <div style={{ marginBottom: 18 }}>
            <label style={lbl}>Title *</label>
            <input style={inp} value={form.title} onChange={e => set('title', e.target.value)} placeholder="Article title" />
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={lbl}>Summary</label>
            <input style={inp} value={form.summary} onChange={e => set('summary', e.target.value)} placeholder="Brief description (shown in article cards)" />
          </div>

          <div style={{ display: 'flex', gap: 16, marginBottom: 18 }}>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Category</label>
              <select style={inp} value={form.category_id} onChange={e => set('category_id', e.target.value)}>
                <option value="">— No Category —</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Tags <span style={{ fontSize: 11, fontWeight: 400, color: '#9ca3af' }}>(comma-separated)</span></label>
              <input style={inp} value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="e.g. vpn, security, tutorial" />
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={lbl}>Content *</label>
            <textarea
              style={{ ...inp, minHeight: 300, resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6 }}
              value={form.content}
              onChange={e => set('content', e.target.value)}
              placeholder="Write your article content here..."
            />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => navigate(-1)} style={{ background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 6, padding: '10px 18px', cursor: 'pointer', fontSize: 14 }}>Cancel</button>
            <button type="submit" disabled={saving} onClick={e => handleSubmit(e, 'draft')} style={{ background: '#6b7280', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 18px', cursor: 'pointer', fontSize: 14 }}>
              Save as Draft
            </button>
            <button type="button" disabled={saving} onClick={e => handleSubmit(e, 'pending_approval')} style={{ background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 18px', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
              Submit for Review
            </button>
            {user?.role === 'admin' && (
              <button type="button" disabled={saving} onClick={e => handleSubmit(e, 'published')} style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 18px', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
                Publish Directly
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
