import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Papers } from '../../api';
import { Badge, Spinner, EmptyState, StatCard, fmtDate } from '../../components/UI';

export default function MyPapers() {
  const [papers, setPapers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate              = useNavigate();

  useEffect(() => {
    Papers.mine().then(r => setPapers(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statusColors = { SUBMITTED: '#1e5799', UNDER_REVIEW: '#9c6c00', ACCEPTED: '#2d6a4f', REJECTED: '#9b1c1c', REVISION_REQUIRED: '#a0400a' };

  if (loading) return <div className="container page"><Spinner /></div>;

  const counts = { SUBMITTED: 0, UNDER_REVIEW: 0, ACCEPTED: 0, REJECTED: 0, REVISION_REQUIRED: 0 };
  papers.forEach(p => counts[p.status] = (counts[p.status] || 0) + 1);

  return (
    <div className="container page">
      <div className="page-header flex-between">
        <div><h1>My Papers</h1><p>Track your research paper submissions and review status</p></div>
        <button className="btn btn-primary" onClick={() => navigate('/conferences')}>+ Submit Paper</button>
      </div>

      {papers.length === 0 ? (
        <EmptyState icon="📄" message="No papers submitted yet.">
          <button className="btn btn-primary mt-3" onClick={() => navigate('/conferences')}>Browse Conferences</button>
        </EmptyState>
      ) : (
        <>
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5,1fr)', marginBottom: 24 }}>
            {Object.entries(statusColors).map(([k, c]) => (
              <StatCard key={k} value={counts[k] || 0} label={k.replace(/_/g,' ')} color={c} />
            ))}
          </div>

          <div className="grid-2">
            {papers.map(p => (
              <div className="card" key={p.id}>
                <div className="card-body">
                  <div className="flex-between mb-2"><Badge status={p.status} /><span className="chip">{p.fileType}</span></div>
                  <h4 style={{ color: 'var(--navy)', marginBottom: 4 }}>{p.title}</h4>
                  <p className="text-sm text-muted">{p.conferenceTitle}</p>
                  <p className="text-sm mt-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: 'var(--text-light)' }}>
                    {p.abstractText}
                  </p>
                  <div className="mt-2" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {(p.keywords || '').split(',').slice(0, 4).map(k => <span key={k} className="chip">{k.trim()}</span>)}
                  </div>
                </div>
                <div className="card-footer flex-between">
                  <span className="text-xs text-muted">Submitted {fmtDate(p.submittedAt)}</span>
                  <a href={Papers.downloadUrl(p.id)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">⬇ Download</a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
