import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Conferences, Sessions, Registrations } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, Spinner, Alert, Modal, FormGroup, fmtDate, fmtDateTime } from '../components/UI';

export default function ConferenceDetail() {
  const { id }                    = useParams();
  const [conf, setConf]           = useState(null);
  const [sessions, setSessions]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [sessForm, setSessForm]   = useState({});
  const [saving, setSaving]       = useState(false);
  const [modalErr, setModalErr]   = useState('');
  const { loggedIn, admin }       = useAuth();
  const toast                     = useToast();
  const navigate                  = useNavigate();

  const load = async () => {
    try {
      const [c, s] = await Promise.all([Conferences.getOne(id), Sessions.byConference(id)]);
      setConf(c.data); setSessions(s.data);
    } catch (_) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleRegister = async () => {
    if (!loggedIn) { navigate('/login'); return; }
    try { await Registrations.register(id); toast('Successfully registered! 🎉'); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
  };

  const handleAddSession = async () => {
    setSaving(true); setModalErr('');
    try {
      await Sessions.create({ ...sessForm, conferenceId: parseInt(id) });
      toast('Session added!'); setShowModal(false); load();
    } catch (e) { setModalErr(e.response?.data?.message || e.message); }
    finally { setSaving(false); }
  };

  const handleDeleteSession = async (sid) => {
    if (!confirm('Remove this session?')) return;
    try { await Sessions.delete(sid); toast('Session removed.'); load(); }
    catch (e) { toast(e.message, 'error'); }
  };

  const sf = (name) => ({ name, className: 'form-control', value: sessForm[name] || '', onChange: e => setSessForm(f => ({ ...f, [name]: e.target.value })) });

  if (loading) return <div className="container page"><Spinner /></div>;
  if (!conf)   return <div className="container page"><Alert type="danger">Conference not found.</Alert></div>;

  return (
    <>
      {/* Hero */}
      <div className="hero" style={{ padding: '44px 0' }}>
        <div className="container">
          <button onClick={() => navigate('/conferences')} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,.5)', fontSize: '.82rem', cursor: 'pointer', marginBottom: 12 }}>← Back to Conferences</button>
          <div className="flex-between" style={{ flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
            <div style={{ flex: 1, minWidth: 280 }}>
              <div className="hero-subtitle">{conf.topic || 'Academic Conference'}</div>
              <h1>{conf.title}</h1>
              <div className="conf-meta" style={{ marginTop: 14 }}>
                <span className="conf-meta-item" style={{ color: 'rgba(255,255,255,.6)' }}>📍 {conf.venue}</span>
                <span className="conf-meta-item" style={{ color: 'rgba(255,255,255,.6)' }}>📅 {fmtDate(conf.startDate)} – {fmtDate(conf.endDate)}</span>
                <span className="conf-meta-item" style={{ color: 'rgba(255,255,255,.6)' }}>👥 {conf.registrationCount}{conf.maxParticipants ? ` / ${conf.maxParticipants}` : ''}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
              <Badge status={conf.status} />
              {loggedIn && !admin && (
                <>
                  <button className="btn btn-gold" onClick={handleRegister}>Register Now</button>
                  <button className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,.3)' }} onClick={() => navigate('/submit-paper', { state: { confId: conf.id, confTitle: conf.title } })}>📄 Submit Paper</button>
                </>
              )}
              {admin && (
                <button className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,.3)' }} onClick={() => { setSessForm({}); setModalErr(''); setShowModal(true); }}>
                  + Add Session
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container page">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
          {/* About */}
          <div>
            <h3 className="section-title">About This Conference</h3>
            <p style={{ lineHeight: 1.8, color: 'var(--text)' }}>{conf.description || 'No description provided.'}</p>
            {conf.submissionDeadline && <Alert type="warning" style={{ marginTop: 16 }}>⏰ Submission deadline: <strong>{fmtDate(conf.submissionDeadline)}</strong></Alert>}
            <div className="card mt-4">
              <div className="card-body">
                <div className="section-title-sm mb-3">Key Details</div>
                {[['📍 Venue', conf.venue], ['📅 Start', fmtDate(conf.startDate)], ['📅 End', fmtDate(conf.endDate)],
                  ['⏰ Deadline', fmtDate(conf.submissionDeadline)], ['🏷 Topic', conf.topic || '—'],
                  ['🪑 Capacity', conf.maxParticipants ? `${conf.maxParticipants} max` : 'Unlimited']
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--grey-100)' }}>
                    <span className="text-sm text-muted">{k}</span>
                    <span className="text-sm" style={{ fontWeight: 500 }}>{v || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div>
            <h3 className="section-title">Conference Schedule</h3>
            {sessions.length ? (
              <div className="timeline">
                {sessions.map(s => (
                  <div className="timeline-item" key={s.id}>
                    <div className="timeline-dot" />
                    <div className="timeline-time">{fmtDateTime(s.startTime)} – {fmtDateTime(s.endTime)}</div>
                    <div className="timeline-title">{s.title}</div>
                    <div className="timeline-meta">{s.speaker && `🎤 ${s.speaker}`}{s.room && ` · 📍 ${s.room}`}</div>
                    {s.description && <p className="text-sm mt-1" style={{ color: 'var(--text-light)' }}>{s.description}</p>}
                    {admin && <button className="btn btn-ghost btn-sm mt-2" onClick={() => handleDeleteSession(s.id)}>🗑 Remove</button>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '32px 0' }}>
                <div className="icon">📅</div>
                <p>Schedule not yet published.</p>
                {admin && <button className="btn btn-outline btn-sm mt-3" onClick={() => { setSessForm({}); setShowModal(true); }}>Add First Session</button>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Session Modal */}
      {showModal && (
        <Modal title="Add Session" onClose={() => setShowModal(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAddSession} disabled={saving}>{saving ? 'Adding…' : 'Add Session'}</button>
          </>}>
          {modalErr && <Alert type="danger">{modalErr}</Alert>}
          <FormGroup label="Session Title *"><input {...sf('title')} required /></FormGroup>
          <div className="form-row">
            <FormGroup label="Start Time *"><input type="datetime-local" {...sf('startTime')} required /></FormGroup>
            <FormGroup label="End Time *"><input type="datetime-local" {...sf('endTime')} required /></FormGroup>
          </div>
          <div className="form-row">
            <FormGroup label="Speaker"><input {...sf('speaker')} placeholder="Prof. Jane Doe" /></FormGroup>
            <FormGroup label="Room"><input {...sf('room')} placeholder="Hall A" /></FormGroup>
          </div>
          <FormGroup label="Description"><textarea {...sf('description')} className="form-control" rows={2} /></FormGroup>
        </Modal>
      )}
    </>
  );
}
