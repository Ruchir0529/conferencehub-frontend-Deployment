import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Auth } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Alert } from '../../components/UI';

export default function Login() {
  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const { login, admin }    = useAuth();
  const navigate            = useNavigate();
  const toast               = useToast();

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await Auth.login(form.email, form.password);
      login(data);
      toast(`Welcome back, ${data.name}! 👋`);
      navigate(data.role === 'ADMIN' ? '/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally { setLoading(false); }
  };

  const features = [
    ['📄', 'Paper Submissions', 'Upload and track research papers through peer review'],
    ['🎓', 'Conference Access', 'Register for upcoming global academic conferences'],
    ['🔍', 'Review System', 'Structured peer review with scoring and decisions'],
    ['📅', 'Schedules', 'View detailed session schedules with speakers and rooms'],
  ];

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">Conference<span>Hub</span></div>
          <div className="auth-tagline">The academic conference management platform trusted by researchers worldwide.</div>
          {features.map(([icon, title, desc]) => (
            <div className="auth-feature" key={title}>
              <div className="auth-feature-icon">{icon}</div>
              <div className="auth-feature-text">
                <h4 style={{ color: 'white', fontSize: '.95rem', marginBottom: 2 }}>{title}</h4>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>Welcome back</h2>
            <p className="text-muted">Sign in to your Conference Hub account</p>
          </div>

          {error && <Alert type="danger">{error}</Alert>}

          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" name="email" className="form-control" placeholder="you@university.edu" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" name="password" className="form-control" placeholder="••••••••" value={form.password} onChange={handle} required />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <div className="auth-switch" style={{ marginTop: 24 }}>
            Don't have an account? <Link to="/signup" style={{ color: 'var(--navy)', fontWeight: 600 }}>Create one free</Link>
          </div>

          <div style={{ marginTop: 16, padding: 12, background: 'var(--grey-100)', borderRadius: 'var(--radius-sm)', fontSize: '.78rem', color: 'var(--text-light)' }}>
            <strong>Demo credentials:</strong><br />
            Admin: admin@conferencehub.com / Admin@123<br />
            User: alice@university.edu / Test@1234
          </div>
        </div>
      </div>
    </div>
  );
}
