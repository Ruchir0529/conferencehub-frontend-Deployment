import { useEffect, useState } from 'react';
import { Reviews } from '../../api';
import { Badge, Spinner, EmptyState, StatCard, fmtDate } from '../../components/UI';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Reviews.all().then(r => setReviews(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container page"><Spinner /></div>;

  const pending   = reviews.filter(r => r.reviewStatus !== 'COMPLETED').length;
  const completed = reviews.filter(r => r.reviewStatus === 'COMPLETED').length;

  return (
    <div className="container page">
      <div className="page-header"><h1>Peer Reviews</h1><p>Monitor all review assignments and outcomes</p></div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 24 }}>
        <StatCard value={reviews.length} label="Total Assigned" />
        <StatCard value={pending}        label="Pending"   color="var(--warning)" />
        <StatCard value={completed}      label="Completed" color="var(--success)" />
      </div>

      {reviews.length === 0 ? <EmptyState icon="🔍" message="No reviews assigned yet." /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Paper</th><th>Reviewer</th><th>Status</th><th>Decision</th><th>Score</th><th>Assigned</th><th>Completed</th><th>Comments</th></tr></thead>
            <tbody>
              {reviews.map(r => (
                <tr key={r.id}>
                  <td><strong>{r.paperTitle}</strong></td>
                  <td className="text-sm">{r.reviewerName}</td>
                  <td><Badge status={r.reviewStatus} /></td>
                  <td><Badge status={r.decision} /></td>
                  <td>{r.score != null ? <span className="chip">{r.score}/10</span> : '—'}</td>
                  <td className="text-sm">{fmtDate(r.assignedAt)}</td>
                  <td className="text-sm">{fmtDate(r.completedAt)}</td>
                  <td className="text-sm" style={{ maxWidth: 180, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.comments || ''}>{r.comments || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
