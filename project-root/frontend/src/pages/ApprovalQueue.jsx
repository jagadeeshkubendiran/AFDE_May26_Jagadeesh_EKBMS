import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPendingArticles, reviewArticle, publishArticle } from '../services/api'

export default function ApprovalQueue() {
  const navigate = useNavigate()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewForms, setReviewForms] = useState({})

  const load = () => {
    setLoading(true)
    getPendingArticles().then(r => setArticles(r.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const initForm = (id) => setReviewForms(f => ({ ...f, [id]: { action: 'approve', comment: '' } }))
  const closeForm = (id) => setReviewForms(f => { const n = { ...f }; delete n[id]; return n })

  const handleReview = async (articleId, id) => {
    const form = reviewForms[id]
    await reviewArticle(articleId, { action: form.action, comment: form.comment })
    closeForm(id)
    load()
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 6px', color: '#1a1f36', fontSize: 22 }}>Approval Queue</h2>
      <p style={{ margin: '0 0 24px', color: '#6b7280', fontSize: 14 }}>Articles waiting for your review.</p>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Loading...</div>
      ) : articles.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 10, padding: 48, textAlign: 'center', color: '#9ca3af', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          🎉 No articles pending review.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {articles.map(a => (
            <div key={a.id} style={{ background: '#fff', borderRadius: 10, padding: 22, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', border: '1px solid #fef3c7' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>{a.article_id}</div>
                  <h3 style={{ margin: '0 0 6px', fontSize: 16, color: '#1a1f36' }}>{a.title}</h3>
                  {a.summary && <p style={{ margin: '0 0 8px', fontSize: 13, color: '#6b7280' }}>{a.summary}</p>}
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>
                    By <b style={{ color: '#374151' }}>{a.author?.name}</b> · Submitted {a.created_at ? new Date(a.created_at).toLocaleDateString() : ''}
                  </div>
                  {a.tags && <div style={{ marginTop: 6 }}>{a.tags.split(',').filter(Boolean).map(t => <span key={t} style={{ background: '#eff6ff', color: '#2563eb', padding: '1px 8px', borderRadius: 10, fontSize: 11, marginRight: 4 }}>{t.trim()}</span>)}</div>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button onClick={() => navigate(`/articles/${a.article_id}`)} style={{ background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13 }}>View</button>
                  {!reviewForms[a.id] && (
                    <button onClick={() => initForm(a.id)} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Review</button>
                  )}
                </div>
              </div>

              {reviewForms[a.id] && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    {['approve', 'reject'].map(action => (
                      <button key={action} onClick={() => setReviewForms(f => ({ ...f, [a.id]: { ...f[a.id], action } }))}
                        style={{ background: reviewForms[a.id].action === action ? (action === 'approve' ? '#10b981' : '#dc2626') : '#f3f4f6', color: reviewForms[a.id].action === action ? '#fff' : '#374151', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                        {action === 'approve' ? '✅ Approve' : '❌ Reject'}
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={reviewForms[a.id].comment}
                    onChange={e => setReviewForms(f => ({ ...f, [a.id]: { ...f[a.id], comment: e.target.value } }))}
                    placeholder="Review comment (optional)..."
                    style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '8px 12px', fontSize: 13, minHeight: 60, boxSizing: 'border-box', resize: 'vertical', marginBottom: 8 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => handleReview(a.article_id, a.id)} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Submit</button>
                    <button onClick={() => closeForm(a.id)} style={{ background: '#f3f4f6', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
