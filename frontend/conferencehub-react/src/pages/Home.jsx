import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Conferences } from '../api';
import { useAuth } from '../context/AuthContext';
import ConferenceCard from '../components/ConferenceCard';
import { Spinner, EmptyState } from '../components/UI';

export default function Home() {
  const [confs, setConfs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const { loggedIn, admin }   = useAuth();
  const navigate              = useNavigate();

  const load = async () => {
    try {
      const { data } = await Conferences.getActive();
      setConfs(data.slice(0, 6));
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const stats = [['500+','Researchers'],['50+','Conferences'],['1000+','Papers Reviewed'],['99%','Satisfaction']];
  const features = [
    ['📄','Paper Submission','Upload PDF or JPEG papers, track review status from submission to acceptance.'],
    ['🔍','Peer Review','Structured reviewer assignment, scoring, and decision tracking.'],
    ['📅','Smart Scheduling','Create and publish conference sessions with speakers, rooms, and timing.'],
    ['📋','Easy Registration','One-click conference registration with capacity management.'],
    ['🔒','Secure & Reliable','JWT authentication, BCrypt passwords, and role-based access.'],
    ['🌐','Multi-Conference','Manage unlimited conferences with independent participants and submissions.'],
  ];

  return (
    <>
      {/* Hero */}
      <div className="hero">
        <div className="container">
          <div className="hero-subtitle">Academic Excellence Platform</div>
          <h1>Where Research Meets<br />Recognition</h1>
          <p>Submit papers, register for conferences, and connect with the global academic community — all in one place.</p>
          <div className="hero-actions">
            {loggedIn ? (
              <>
                <button className="btn btn-gold btn-lg" onClick={() => navigate('/conferences')}>Browse Conferences</button>
                {!admin && <button className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: 'rgba(255,255,255,.35)' }} onClick={() => navigate('/my-papers')}>My Papers</button>}
              </>
            ) : (
              <>
                <button className="btn btn-gold btn-lg" onClick={() => navigate('/signup')}>Get Started Free</button>
                <button className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: 'rgba(255,255,255,.35)' }} onClick={() => navigate('/login')}>Sign In</button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ background: 'var(--navy-mid)', color: 'white', padding: '24px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, textAlign: 'center' }}>
            {stats.map(([v, l]) => (
              <div key={l}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--gold-light)' }}>{v}</div>
                <div style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.5)', letterSpacing: '.08em', textTransform: 'uppercase' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conferences */}
      <div className="container page">
        <div className="flex-between mb-4">
          <h2 className="section-title">Upcoming Conferences</h2>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('/conferences')}>View All →</button>
        </div>

        {loading ? <Spinner /> : confs.length
          ? <div className="grid-2">{confs.map(c => <ConferenceCard key={c.id} conf={c} onRefresh={load} />)}</div>
          : <EmptyState icon="🎓" message="No upcoming conferences at the moment." />}

        {/* Features */}
        <div style={{ marginTop: 64 }}>
          <div className="section-title-sm" style={{ textAlign: 'center', marginBottom: 8 }}>Why Conference Hub</div>
          <h2 style={{ textAlign: 'center', marginBottom: 40 }}>Everything you need,<br />in one platform</h2>
          <div className="grid-3">
            {features.map(([icon, title, desc]) => (
              <div className="card" key={title}>
                <div className="card-body" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: 12 }}>{icon}</div>
                  <h4>{title}</h4>
                  <p className="text-sm mt-2">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
