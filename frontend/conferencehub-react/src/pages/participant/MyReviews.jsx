import { useEffect, useState } from 'react';
import { Reviews, Papers } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Badge, Spinner, EmptyState, StatCard, Alert, fmtDate } from '../../components/UI';

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forms, setForms]     = useState({});
  const [errors, setErrors]   = useState({});
  const toast                 = useToast();

  const load = async () => {
    try { const { data } = await Reviews.mine(); setReviews(data); }
    catch (_) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const setField = (id, field, val) => setForms(f => ({ ...f, [id]: { ...f[id], [field]: val } }));

  const submitReview = async (r) => {
    const f = forms[r.id] || {};
    if (!f.score || !f.decision || !f.comments) { setErrors(e => ({ ...e, [r.id]: 'Please fill in score, decision, and comments.' })); return; }
    try {
      await Reviews.submit(r.id, { paperId: r.paperId, reviewerId: r.reviewerId, score: parseInt(f.score), decision: f.decision, comments: f.comments, reviewStatus: 'COMPLETED' });
      toast('Review submitted! ✅'); load();
    } catch (e) { setErrors(er => ({ ...er, [r.id]: e.response?.data?.message || e.message })); }
  };

  if (loading) return <div className="container page"><Spinner /></div>;

  const pending   = reviews.filter(r => r.reviewStatus !== 'COMPLETED');
  const completed = reviews.filter(r => r.reviewStatus === 'COMPLETED');

  return (
    <div className="container page">
      <div className="page-header"><h1>My Reviews</h1><p>Papers assigned to you for peer review</p></div>

      {reviews.length === 0 ? (
        <EmptyState icon="🔍" message="No papers assigned for review yet." />
      ) : (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 28 }}>
            <StatCard value={reviews.length}  label="Total Assigned" />
            <StatCard value={pending.length}  label="Pending"   color="var(--warning)" />
            <StatCard value={completed.length} label="Completed" color="var(--success)" />
          </div>

          {pending.length > 0 && (
            <>
              <h3 className="section-title">Pending Reviews</h3>
              <div className="grid-2 mb-4">
                {pending.map(r => (
                  <div className="card" key={r.id}>
                    <div className="card-body">
                      <div className="flex-between mb-2"><Badge status={r.reviewStatus} /><span className="text-xs text-muted">Assigned {fmtDate(r.assignedAt)}</span></div>
                      <h4 style={{ color: 'var(--navy)' }}>{r.paperTitle}</h4>
                      <div className="mt-2 mb-3">
                        <a href={Papers.downloadUrl(r.paperId)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">⬇ Download Paper</a>
                      </div>
                      <hr className="divider" />
                      <div className="section-title-sm mb-2">Submit Your Review</div>
                      {errors[r.id] && <Alert type="danger">{errors[r.id]}</Alert>}
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Score (1–10) *</label>
                          <input type="number" className="form-control" min={1} max={10} value={forms[r.id]?.score || ''} onChange={e => setField(r.id,'score',e.target.value)} placeholder="e.g. 7" />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Decision *</label>
                          <select className="form-control" value={forms[r.id]?.decision || ''} onChange={e => setField(r.id,'decision',e.target.value)}>
                            <option value="">— Select —</option>
                            <option value="ACCEPT">Accept</option>
                            <option value="REJECT">Reject</option>
                            <option value="REVISION_REQUIRED">Revision Required</option>
                          </select>
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Comments *</label>
                        <textarea className="form-control" rows={4} value={forms[r.id]?.comments || ''} onChange={e => setField(r.id,'comments',e.target.value)} placeholder="Detailed review comments…" />
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => submitReview(r)}>Submit Review</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {completed.length > 0 && (
            <>
              <h3 className="section-title">Completed Reviews</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Paper</th><th>Decision</th><th>Score</th><th>Completed</th><th>Comments</th></tr></thead>
                  <tbody>
                    {completed.map(r => (
                      <tr key={r.id}>
                        <td><strong>{r.paperTitle}</strong></td>
                        <td><Badge status={r.decision} /></td>
                        <td>{r.score != null ? <span className="chip">{r.score}/10</span> : '—'}</td>
                        <td className="text-sm">{fmtDate(r.completedAt)}</td>
                        <td className="text-sm" style={{ maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.comments || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
