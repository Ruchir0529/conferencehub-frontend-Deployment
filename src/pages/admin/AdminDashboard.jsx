import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Admin, Conferences } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Badge, Spinner, StatCard, fmtDate } from '../../components/UI';

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [confs, setConfs]   = useState([]);
  const [loading, setLoading] = useState(true);
  const toast               = useToast();
  const navigate            = useNavigate();

  useEffect(() => {
    Promise.all([Admin.dashboard(), Conferences.getAll()])
      .then(([s, c]) => { setStats(s.data); setConfs(c.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const deleteConf = async (id) => {
    if (!confirm('Delete this conference permanently?')) return;
    try { await Conferences.delete(id); toast('Conference deleted.'); setConfs(c => c.filter(x => x.id !== id)); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  if (loading) return <div className="container page"><Spinner /></div>;

  const statCards = [
    ['totalConferences','Conferences','🎓'],['activeConferences','Active / Upcoming','📅'],
    ['totalParticipants','Participants','👥'],['totalRegistrations','Registrations','📋'],
    ['totalPapers','Papers','📄'],['pendingReviews','Pending Reviews','🔍'],
    ['acceptedPapers','Accepted','✅'],['rejectedPapers','Rejected','❌'],
  ];

  return (
    <div className="container page">
      <div className="page-header"><h1>Admin Dashboard</h1><p>System overview and conference management</p></div>

      <div className="stats-grid">
        {statCards.map(([k, l, i]) => <StatCard key={k} value={stats?.[k]} label={l} icon={i} />)}
      </div>

      <div className="flex-between mb-3">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/conferences')}>+ New Conference</button>
          <button className="btn btn-outline" onClick={() => navigate('/admin/papers')}>Manage Papers</button>
          <button className="btn btn-outline" onClick={() => navigate('/admin/reviews')}>View Reviews</button>
          <button className="btn btn-outline" onClick={() => navigate('/admin/users')}>Manage Users</button>
        </div>
      </div>

      <h3 className="section-title">All Conferences</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Venue</th><th>Dates</th><th>Status</th><th>Seats</th><th>Actions</th></tr></thead>
          <tbody>
            {confs.map(c => (
              <tr key={c.id}>
                <td>
                  <strong>{c.title}</strong>
                  {c.topic && <><br /><span className="chip">{c.topic}</span></>}
                </td>
                <td className="text-sm">{c.venue}</td>
                <td className="text-sm">{fmtDate(c.startDate)}<br /><span className="text-muted">→ {fmtDate(c.endDate)}</span></td>
                <td><Badge status={c.status} /></td>
                <td className="text-sm">
                  {c.registrationCount}{c.maxParticipants ? ` / ${c.maxParticipants}` : ''}
                  {c.maxParticipants && (
                    <div style={{ height: 4, background: 'var(--grey-200)', borderRadius: 2, marginTop: 4, width: 80 }}>
                      <div style={{ height: 4, background: 'var(--gold)', borderRadius: 2, width: `${Math.min(100, Math.round(c.registrationCount / c.maxParticipants * 100))}%` }} />
                    </div>
                  )}
                </td>
                <td>
                  <div className="table-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/conferences/${c.id}`)}>View</button>
                    <button className="btn btn-outline btn-sm" onClick={() => navigate('/conferences')}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteConf(c.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
