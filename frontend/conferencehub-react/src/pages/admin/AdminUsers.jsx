import { useEffect, useState } from 'react';
import { Admin } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Badge, Spinner, EmptyState, StatCard, fmtDate } from '../../components/UI';

export default function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const toast                 = useToast();

  const load = async () => {
    try { const { data } = await Admin.users(); setUsers(data); }
    catch (_) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return;
    try { await Admin.deleteUser(id); toast('User deleted.'); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  const toggleRole = async (id, current) => {
    const newRole = current === 'ADMIN' ? 'PARTICIPANT' : 'ADMIN';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try { await Admin.setRole(id, newRole); toast(`Role updated to ${newRole}.`); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.institution||'').toLowerCase().includes(q);
  });

  if (loading) return <div className="container page"><Spinner /></div>;

  return (
    <div className="container page">
      <div className="page-header"><h1>Users</h1><p>Manage all registered participants and administrators</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 24 }}>
        <StatCard value={users.length}                              label="Total Users" />
        <StatCard value={users.filter(u=>u.role==='ADMIN').length} label="Admins" color="var(--gold)" />
        <StatCard value={users.filter(u=>u.role==='PARTICIPANT').length} label="Participants" color="#1e5799" />
      </div>

      <div style={{ marginBottom: 16 }}>
        <input className="form-control" placeholder="🔍  Search by name, email, institution…" style={{ maxWidth: 380 }} value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? <EmptyState icon="👥" message="No users found." /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Institution</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="flex-center gap-2">
                      <div className="avatar" style={{ width: 30, height: 30, fontSize: '.75rem' }}>{u.name[0]}</div>
                      <strong>{u.name}</strong>
                    </div>
                  </td>
                  <td className="text-sm">{u.email}</td>
                  <td><Badge status={u.role} /></td>
                  <td className="text-sm">{u.institution || '—'}</td>
                  <td className="text-sm">{fmtDate(u.createdAt)}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => toggleRole(u.id, u.role)}>
                        {u.role === 'ADMIN' ? '→ Participant' : '→ Admin'}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
