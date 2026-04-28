import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Registrations } from '../api';
import { Badge, fmtDate } from './UI';

export default function ConferenceCard({ conf, onEdit, onDelete, onRefresh }) {
  const { loggedIn, admin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleRegister = async () => {
    if (!loggedIn) { navigate('/login'); return; }
    try {
      await Registrations.register(conf.id);
      toast('Successfully registered! 🎉');
      onRefresh?.();
    } catch (e) {
      toast(e.response?.data?.message || e.message, 'error');
    }
  };

  return (
    <div className="conf-card">
      <div className="conf-card-accent" />
      <div className="conf-card-body">
        <div className="flex-between mb-2">
          <Badge status={conf.status} />
          <span className="chip">{conf.topic || 'General'}</span>
        </div>
        <div className="conf-title">{conf.title}</div>
        <p className="text-sm mt-1" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', color: 'var(--text-light)' }}>
          {conf.description}
        </p>
        <div className="conf-meta">
          <span className="conf-meta-item">📍 {conf.venue}</span>
          <span className="conf-meta-item">📅 {fmtDate(conf.startDate)} – {fmtDate(conf.endDate)}</span>
          <span className="conf-meta-item">👥 {conf.registrationCount}{conf.maxParticipants ? ` / ${conf.maxParticipants}` : ''} registered</span>
          {conf.submissionDeadline && <span className="conf-meta-item">⏰ Deadline: {fmtDate(conf.submissionDeadline)}</span>}
        </div>
      </div>
      <div className="conf-card-footer">
        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/conferences/${conf.id}`)}>View Details</button>
        {loggedIn && !admin && (
          <button className="btn btn-gold btn-sm" onClick={handleRegister}>Register</button>
        )}
        {admin && (
          <>
            <button className="btn btn-outline btn-sm" onClick={() => onEdit?.(conf)}>Edit</button>
            <button className="btn btn-danger btn-sm" onClick={() => onDelete?.(conf.id)}>Delete</button>
          </>
        )}
      </div>
    </div>
  );
}
