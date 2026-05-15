import { useEffect, useState } from 'react'
import { getUsers, toggleUser, changeRole } from '../services/api'
import { useAuth } from '../context/AuthContext'

const roleBadge = (role) => {
  const c = { admin: { bg: '#fef2f2', color: '#dc2626' }, author: { bg: '#eff6ff', color: '#2563eb' }, reviewer: { bg: '#f5f3ff', color: '#7c3aed' }, employee: { bg: '#f0fdf4', color: '#16a34a' } }
  const x = c[role] || { bg: '#f3f4f6', color: '#374151' }
  return { background: x.bg, color: x.color, padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }
}

export default function UserManagement() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    getUsers().then(r => setUsers(r.data)).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleToggle = async (id) => {
    await toggleUser(id)
    load()
  }

  const handleRoleChange = async (id, role) => {
    await changeRole(id, role)
    load()
  }

  const filtered = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0, color: '#1a1f36', fontSize: 22 }}>User Management</h2>
        <span style={{ fontSize: 13, color: '#6b7280' }}>{users.length} users</span>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid #f3f4f6' }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '7px 12px', fontSize: 13, width: 260 }} />
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Loading...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f9fafb' }}>
              <tr>
                {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 12, color: '#6b7280', fontWeight: 600, borderBottom: '1px solid #e5e7eb' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 500, color: '#1a1f36' }}>{u.name}{u.id === me?.id && <span style={{ marginLeft: 6, fontSize: 10, color: '#9ca3af' }}>(you)</span>}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#6b7280' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {u.id === me?.id ? (
                      <span style={roleBadge(u.role)}>{u.role}</span>
                    ) : (
                      <select value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)}
                        style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '4px 8px', fontSize: 12, cursor: 'pointer' }}>
                        {['admin', 'author', 'reviewer', 'employee'].map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: u.is_active ? '#f0fdf4' : '#fef2f2', color: u.is_active ? '#16a34a' : '#dc2626', padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600 }}>
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#9ca3af' }}>{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {u.id !== me?.id && (
                      <button onClick={() => handleToggle(u.id)} style={{ background: u.is_active ? '#fef2f2' : '#f0fdf4', color: u.is_active ? '#dc2626' : '#16a34a', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                        {u.is_active ? 'Disable' : 'Enable'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
