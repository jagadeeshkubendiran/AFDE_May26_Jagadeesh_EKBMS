import { useEffect, useState } from 'react'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/api'

export default function CategoryManagement() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ name: '', description: '' })
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const load = () => getCategories().then(r => setCategories(r.data)).catch(console.error)
  useEffect(() => { load() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Name is required'); return }
    setError('')
    try {
      if (editing) {
        await updateCategory(editing, form)
        setEditing(null)
      } else {
        await createCategory(form)
      }
      setForm({ name: '', description: '' })
      load()
    } catch (err) { setError(err.response?.data?.detail || 'Error') }
  }

  const startEdit = (c) => { setEditing(c.id); setForm({ name: c.name, description: c.description || '' }) }
  const cancelEdit = () => { setEditing(null); setForm({ name: '', description: '' }); setError('') }

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return
    try { await deleteCategory(id); load() }
    catch (err) { setError(err.response?.data?.detail || 'Delete failed') }
  }

  const inp = { width: '100%', border: '1px solid #d1d5db', borderRadius: 6, padding: '9px 12px', fontSize: 14, boxSizing: 'border-box' }

  return (
    <div>
      <h2 style={{ margin: '0 0 24px', color: '#1a1f36', fontSize: 22 }}>Category Management</h2>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {/* Form */}
        <div style={{ flex: '0 0 320px', background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', alignSelf: 'flex-start' }}>
          <h3 style={{ margin: '0 0 18px', fontSize: 15, color: '#1a1f36' }}>{editing ? 'Edit Category' : 'Add Category'}</h3>
          {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '8px 12px', borderRadius: 6, marginBottom: 12, fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Name *</label>
              <input style={inp} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Category name" />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Description</label>
              <textarea style={{ ...inp, minHeight: 70, resize: 'vertical' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional description" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '9px 18px', cursor: 'pointer', fontSize: 14, fontWeight: 600, flex: 1 }}>
                {editing ? 'Update' : 'Add Category'}
              </button>
              {editing && <button type="button" onClick={cancelEdit} style={{ background: '#f3f4f6', border: 'none', borderRadius: 6, padding: '9px 14px', cursor: 'pointer', fontSize: 13 }}>Cancel</button>}
            </div>
          </form>
        </div>

        {/* List */}
        <div style={{ flex: 1, minWidth: 280, background: '#fff', borderRadius: 10, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, color: '#1a1f36' }}>Categories ({categories.length})</h3>
          {categories.length === 0 ? <div style={{ color: '#9ca3af', padding: 16, textAlign: 'center' }}>No categories yet.</div> : (
            categories.map(c => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1f36' }}>{c.name}</div>
                  {c.description && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{c.description}</div>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button onClick={() => startEdit(c)} style={{ background: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>Edit</button>
                  <button onClick={() => handleDelete(c.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
