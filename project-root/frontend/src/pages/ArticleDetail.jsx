import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getArticle, deleteArticle, toggleBookmark, rateArticle, getComments, addComment, deleteComment, getAttachments, uploadAttachment, deleteAttachment, publishArticle, reviewArticle } from '../services/api'
import { useAuth } from '../context/AuthContext'

const statusBadge = (s) => {
  const c = { published: { bg: '#f0fdf4', color: '#16a34a' }, pending_approval: { bg: '#fffbeb', color: '#d97706' }, draft: { bg: '#f9fafb', color: '#4b5563' }, approved: { bg: '#eff6ff', color: '#2563eb' }, rejected: { bg: '#fef2f2', color: '#dc2626' }, archived: { bg: '#f5f3ff', color: '#7c3aed' } }
  const x = c[s] || { bg: '#f3f4f6', color: '#374151' }
  return { background: x.bg, color: x.color, padding: '4px 12px', borderRadius: 12, fontSize: 12, fontWeight: 600 }
}

export default function ArticleDetail() {
  const { articleId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [article, setArticle] = useState(null)
  const [comments, setComments] = useState([])
  const [attachments, setAttachments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [userRating, setUserRating] = useState(0)
  const [reviewForm, setReviewForm] = useState({ show: false, action: 'approve', comment: '' })
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [ar, cm, at] = await Promise.all([getArticle(articleId), getComments(articleId), getAttachments(articleId)])
      setArticle(ar.data)
      setComments(cm.data)
      setAttachments(at.data)
    } catch { navigate('/articles') }
    setLoading(false)
  }

  useEffect(() => { load() }, [articleId])

  const handleBookmark = async () => {
    const res = await toggleBookmark(articleId)
    setArticle(a => ({ ...a, is_bookmarked: res.data.bookmarked }))
  }

  const handleRate = async (r) => {
    setUserRating(r)
    const res = await rateArticle(articleId, r)
    setArticle(a => ({ ...a, avg_rating: res.data.avg_rating }))
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    await addComment(articleId, { content: commentText })
    setCommentText('')
    getComments(articleId).then(r => setComments(r.data))
  }

  const handleDeleteComment = async (id) => {
    await deleteComment(id)
    setComments(c => c.filter(x => x.id !== id))
  }

  const handleDelete = async () => {
    if (!confirm('Delete this article permanently?')) return
    await deleteArticle(articleId)
    navigate('/articles')
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      await uploadAttachment(articleId, fd)
      getAttachments(articleId).then(r => setAttachments(r.data))
    } catch (err) { setError(err.response?.data?.detail || 'Upload failed') }
    setUploading(false)
  }

  const handleReview = async () => {
    await reviewArticle(articleId, { action: reviewForm.action, comment: reviewForm.comment })
    setReviewForm({ show: false, action: 'approve', comment: '' })
    load()
  }

  const handlePublish = async () => {
    await publishArticle(articleId)
    load()
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Loading...</div>
  if (!article) return null

  const canEdit = user?.role === 'admin' || (user?.role === 'author' && article.author_id === user.id)
  const canReview = ['admin', 'reviewer'].includes(user?.role) && article.status === 'pending_approval'
  const canPublish = ['admin', 'reviewer'].includes(user?.role) && article.status === 'approved'
  const canDelete = user?.role === 'admin' || (user?.role === 'author' && article.author_id === user.id)
  const canUpload = user?.role === 'admin' || (user?.role === 'author' && article.author_id === user.id)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
        <button onClick={() => navigate(-1)} style={{ background: '#f3f4f6', border: 'none', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', fontSize: 13 }}>← Back</button>
        <span style={{ flex: 1 }} />
        {canEdit && <button onClick={() => navigate(`/articles/${articleId}/edit`)} style={{ background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Edit</button>}
        {canReview && <button onClick={() => setReviewForm(f => ({ ...f, show: true, action: 'approve' }))} style={{ background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Review</button>}
        {canPublish && <button onClick={handlePublish} style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Publish</button>}
        {canDelete && <button onClick={handleDelete} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Delete</button>}
      </div>

      {/* Review Panel */}
      {reviewForm.show && (
        <div style={{ background: '#fffbeb', border: '1px solid #f59e0b', borderRadius: 8, padding: 20, marginBottom: 20 }}>
          <h4 style={{ margin: '0 0 12px', color: '#92400e' }}>Review Article</h4>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            {['approve', 'reject'].map(a => (
              <button key={a} onClick={() => setReviewForm(f => ({ ...f, action: a }))}
                style={{ background: reviewForm.action === a ? (a === 'approve' ? '#10b981' : '#dc2626') : '#f3f4f6', color: reviewForm.action === a ? '#fff' : '#374151', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                {a === 'approve' ? '✅ Approve' : '❌ Reject'}
              </button>
            ))}
          </div>
          <textarea value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} placeholder="Review comment (optional)..."
            style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 13, minHeight: 70, boxSizing: 'border-box', resize: 'vertical', marginBottom: 10 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleReview} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Submit Review</button>
            <button onClick={() => setReviewForm(f => ({ ...f, show: false }))} style={{ background: '#f3f4f6', border: 'none', borderRadius: 6, padding: '8px 14px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {/* Main content */}
        <div style={{ flex: '1 1 500px' }}>
          <div style={{ background: '#fff', borderRadius: 10, padding: 28, marginBottom: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>{article.article_id}</span>
              <span style={statusBadge(article.status)}>{article.status.replace('_', ' ')}</span>
              {article.tags && article.tags.split(',').filter(Boolean).map(t => (
                <span key={t} style={{ background: '#eff6ff', color: '#2563eb', padding: '2px 8px', borderRadius: 10, fontSize: 11 }}>{t.trim()}</span>
              ))}
            </div>
            <h1 style={{ margin: '0 0 10px', fontSize: 24, color: '#1a1f36', lineHeight: 1.3 }}>{article.title}</h1>
            {article.summary && <p style={{ margin: '0 0 16px', color: '#6b7280', fontSize: 14, lineHeight: 1.5 }}>{article.summary}</p>}
            <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9ca3af', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f3f4f6' }}>
              <span>By <b style={{ color: '#374151' }}>{article.author?.name}</b></span>
              <span>👁 {article.view_count} views</span>
              {article.avg_rating && <span>⭐ {article.avg_rating}</span>}
              <span>💬 {article.comment_count}</span>
            </div>
            <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{article.content}</div>

            {article.reviewer_comment && (
              <div style={{ background: article.status === 'rejected' ? '#fef2f2' : '#f0fdf4', border: `1px solid ${article.status === 'rejected' ? '#fca5a5' : '#86efac'}`, borderRadius: 8, padding: '12px 16px', marginTop: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: article.status === 'rejected' ? '#dc2626' : '#16a34a', marginBottom: 4 }}>Reviewer Comment</div>
                <div style={{ fontSize: 13, color: '#374151' }}>{article.reviewer_comment}</div>
              </div>
            )}
          </div>

          {/* Comments */}
          <div style={{ background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 15, color: '#1a1f36' }}>Comments ({comments.length})</h3>
            <form onSubmit={handleComment} style={{ marginBottom: 20 }}>
              <textarea value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Add a comment..."
                style={{ width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 13, minHeight: 70, boxSizing: 'border-box', resize: 'vertical', marginBottom: 8 }} />
              <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 16px', cursor: 'pointer', fontSize: 13 }}>Post Comment</button>
            </form>
            {comments.length === 0 ? <div style={{ color: '#9ca3af', fontSize: 13 }}>No comments yet. Be the first!</div> : (
              comments.map(c => (
                <div key={c.id} style={{ padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{c.user?.name || 'User'}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: '#9ca3af' }}>{new Date(c.created_at).toLocaleString()}</span>
                      {(c.user_id === user?.id || user?.role === 'admin') && (
                        <button onClick={() => handleDeleteComment(c.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 12 }}>✕</button>
                      )}
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: '#4b5563', lineHeight: 1.5 }}>{c.content}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ flex: '0 0 260px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Actions */}
          <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h4 style={{ margin: '0 0 12px', fontSize: 13, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>Actions</h4>
            <button onClick={handleBookmark} style={{ width: '100%', background: article.is_bookmarked ? '#eff6ff' : '#f9fafb', color: article.is_bookmarked ? '#2563eb' : '#374151', border: '1px solid #e5e7eb', borderRadius: 6, padding: '8px', cursor: 'pointer', fontSize: 13, marginBottom: 8 }}>
              {article.is_bookmarked ? '🔖 Bookmarked' : '🔖 Bookmark'}
            </button>
            <div style={{ fontSize: 13, color: '#374151', marginTop: 8 }}>Rate this article:</div>
            <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
              {[1, 2, 3, 4, 5].map(r => (
                <button key={r} onClick={() => handleRate(r)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: r <= (userRating || Math.round(article.avg_rating || 0)) ? '#f59e0b' : '#d1d5db' }}>
                  ★
                </button>
              ))}
            </div>
            {article.avg_rating && <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>Average: {article.avg_rating} / 5</div>}
          </div>

          {/* Info */}
          <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h4 style={{ margin: '0 0 12px', fontSize: 13, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>Info</h4>
            {[
              ['Author', article.author?.name],
              ['Created', article.created_at ? new Date(article.created_at).toLocaleDateString() : '—'],
              ['Updated', article.updated_at ? new Date(article.updated_at).toLocaleDateString() : '—'],
              ['Published', article.published_at ? new Date(article.published_at).toLocaleDateString() : '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5 }}>{k}</div>
                <div style={{ fontSize: 13, color: '#374151' }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Attachments */}
          <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h4 style={{ margin: '0 0 12px', fontSize: 13, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>Attachments</h4>
            {error && <div style={{ color: '#dc2626', fontSize: 12, marginBottom: 8 }}>{error}</div>}
            {attachments.length === 0 && <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 10 }}>No attachments</div>}
            {attachments.map(a => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #f3f4f6', fontSize: 12 }}>
                <span style={{ color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: 6 }}>{a.original_name}</span>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <a href={`/api/articles/attachments/${a.id}/download`} download style={{ color: '#2563eb', fontSize: 11 }}>⬇</a>
                  {canUpload && <button onClick={async () => { await deleteAttachment(a.id); getAttachments(articleId).then(r => setAttachments(r.data)) }} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 11 }}>✕</button>}
                </div>
              </div>
            ))}
            {canUpload && (
              <label style={{ display: 'block', marginTop: 10, background: '#eff6ff', color: '#2563eb', border: '1px dashed #93c5fd', borderRadius: 6, padding: '8px', textAlign: 'center', cursor: 'pointer', fontSize: 12 }}>
                {uploading ? 'Uploading...' : '+ Upload File'}
                <input type="file" onChange={handleUpload} style={{ display: 'none' }} accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg" />
              </label>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
