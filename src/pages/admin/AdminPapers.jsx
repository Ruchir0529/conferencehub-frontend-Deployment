import { useEffect, useState } from 'react';
import { Papers, Reviews, Admin } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Badge, Spinner, EmptyState, StatCard, Modal, Alert, FormGroup } from '../../components/UI';
import { fmtDate } from '../../components/UI';

export default function AdminPapers() {
  const [papers, setPapers]     = useState([]);
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusModal, setStatusModal] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [newStatus, setNewStatus]     = useState('');
  const [reviewerId, setReviewerId]   = useState('');
  const [modalErr, setModalErr]       = useState('');
  const toast                         = useToast();

  const load = async () => {
    try {
      const [p, u] = await Promise.all([Papers.all(), Admin.users()]);
      setPapers(p.data); setUsers(u.data);
    } catch (_) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this paper permanently?')) return;
    try { await Papers.delete(id); toast('Paper deleted.'); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  const handleStatus = async () => {
    try { await Papers.setStatus(statusModal.id, newStatus); toast('Status updated.'); setStatusModal(null); load(); }
    catch (e) { setModalErr(e.response?.data?.message || e.message); }
  };

  const handleAssign = async () => {
    if (!reviewerId) { setModalErr('Please select a reviewer.'); return; }
    try { await Reviews.assign({ paperId: assignModal.id, reviewerId: parseInt(reviewerId) }); toast('Reviewer assigned!'); setAssignModal(null); load(); }
    catch (e) { setModalErr(e.response?.data?.message || e.message); }
  };

  const filtered = papers.filter(p => {
    const q = search.toLowerCase();
    return !q || p.title.toLowerCase().includes(q) || p.submittedByName?.toLowerCase().includes(q) || p.conferenceTitle?.toLowerCase().includes(q);
  });

  const counts = { SUBMITTED: 0, UNDER_REVIEW: 0, ACCEPTED: 0, REJECTED: 0, REVISION_REQUIRED: 0 };
  papers.forEach(p => counts[p.status] = (counts[p.status] || 0) + 1);
  const statusColors = { SUBMITTED: '#1e5799', UNDER_REVIEW: '#9c6c00', ACCEPTED: '#2d6a4f', REJECTED: '#9b1c1c', REVISION_REQUIRED: '#a0400a' };

  if (loading) return <div className="container page"><Spinner /></div>;

  return (
    <div className="container page">
      <div className="page-header"><h1>Paper Submissions</h1><p>Manage, review, and update all submitted papers</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5,1fr)', marginBottom: 24 }}>
        {Object.entries(statusColors).map(([k, c]) => <StatCard key={k} value={counts[k] || 0} label={k.replace(/_/g,' ')} color={c} />)}
      </div>

      <div style={{ marginBottom: 16 }}>
        <input className="form-control" placeholder="🔍  Search by title, author, conference…" style={{ maxWidth: 380 }} value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? <EmptyState icon="📄" message="No papers found." /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Author</th><th>Conference</th><th>Type</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.title}</strong><br /><span className="text-xs text-muted">{(p.keywords||'').split(',').slice(0,2).join(', ')}</span></td>
                  <td className="text-sm">{p.submittedByName}</td>
                  <td className="text-sm">{p.conferenceTitle}</td>
                  <td><span className="chip">{p.fileType}</span></td>
                  <td><Badge status={p.status} /></td>
                  <td className="text-sm">{fmtDate(p.submittedAt)}</td>
                  <td>
                    <div className="table-actions">
                      <a href={Papers.downloadUrl(p.id)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">⬇</a>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setStatusModal(p); setNewStatus(p.status); setModalErr(''); }}>Status</button>
                      <button className="btn btn-gold btn-sm" onClick={() => { setAssignModal(p); setReviewerId(''); setModalErr(''); }}>Assign</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Status Modal */}
      {statusModal && (
        <Modal title="Update Paper Status" onClose={() => setStatusModal(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setStatusModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleStatus}>Update</button></>}>
          {modalErr && <Alert type="danger">{modalErr}</Alert>}
          <FormGroup label="New Status">
            <select className="form-control" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
              {['SUBMITTED','UNDER_REVIEW','ACCEPTED','REJECTED','REVISION_REQUIRED'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
            </select>
          </FormGroup>
        </Modal>
      )}

      {/* Assign Modal */}
      {assignModal && (
        <Modal title="Assign Reviewer" onClose={() => setAssignModal(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setAssignModal(null)}>Cancel</button><button className="btn btn-primary" onClick={handleAssign}>Assign</button></>}>
          {modalErr && <Alert type="danger">{modalErr}</Alert>}
          <p className="text-sm text-muted mb-3">Assigning reviewer to: <strong>{assignModal.title}</strong></p>
          <FormGroup label="Select Reviewer *">
            <select className="form-control" value={reviewerId} onChange={e => setReviewerId(e.target.value)}>
              <option value="">— Choose a reviewer —</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
            </select>
          </FormGroup>
        </Modal>
      )}
    </div>
  );
}
