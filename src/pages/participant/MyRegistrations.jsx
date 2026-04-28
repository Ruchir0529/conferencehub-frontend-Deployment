import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Registrations } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Badge, Spinner, EmptyState, StatCard, fmtDate } from '../../components/UI';

export default function MyRegistrations() {
  const [regs, setRegs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const toast                 = useToast();
  const navigate              = useNavigate();

  const load = async () => {
    try { const { data } = await Registrations.mine(); setRegs(data); }
    catch (_) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this registration?')) return;
    try { await Registrations.cancel(id); toast('Registration cancelled.'); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  if (loading) return <div className="container page"><Spinner /></div>;

  const confirmed  = regs.filter(r => r.status === 'CONFIRMED').length;
  const cancelled  = regs.filter(r => r.status === 'CANCELLED').length;

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div><h1>My Registrations</h1><p>Conferences you've registered for</p></div>
        <button className="btn btn-primary" onClick={() => navigate('/conferences')}>Browse More</button>
      </div>

      {regs.length === 0 ? (
        <EmptyState icon="📋" message="You haven't registered for any conferences yet.">
          <button className="btn btn-primary mt-3" onClick={() => navigate('/conferences')}>Browse Conferences</button>
        </EmptyState>
      ) : (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 24 }}>
            <StatCard value={regs.length}  label="Total" />
            <StatCard value={confirmed}    label="Confirmed" />
            <StatCard value={cancelled}    label="Cancelled" color="var(--danger)" />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Conference</th><th>Status</th><th>Registered</th><th>Action</th></tr>
              </thead>
              <tbody>
                {regs.map(r => (
                  <tr key={r.id}>
                    <td>
                      <span style={{ color: 'var(--navy)', fontWeight: 600, cursor: 'pointer' }}
                        onClick={() => navigate(`/conferences/${r.conferenceId}`)}>
                        {r.conferenceTitle}
                      </span>
                    </td>
                    <td><Badge status={r.status} /></td>
                    <td className="text-sm">{fmtDate(r.registeredAt)}</td>
                    <td>
                      {r.status === 'CONFIRMED'
                        ? <button className="btn btn-danger btn-sm" onClick={() => cancel(r.id)}>Cancel</button>
                        : <span className="text-sm text-muted">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
