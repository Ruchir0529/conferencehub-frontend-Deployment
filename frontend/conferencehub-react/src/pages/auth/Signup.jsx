import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Auth } from '../../api';
import { useToast } from '../../context/ToastContext';
import { Alert } from '../../components/UI';

export default function Signup() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', institution: '', phone: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const navigate              = useNavigate();
  const toast                 = useToast();

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await Auth.signup(form);
      toast('Account created! Please sign in. 🎉');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">Conference<span>Hub</span></div>
          <div className="auth-tagline">Join thousands of researchers and academics worldwide.</div>
          {['Free to join and start submitting immediately','Register for multiple conferences with one account','Track all your paper submissions in one place','Get notified on review decisions'].map(t => (
            <div className="auth-feature" key={t}>
              <div className="auth-feature-icon">✓</div>
              <div className="auth-feature-text"><p>{t}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>Create account</h2>
            <p className="text-muted">Join as a conference participant</p>
          </div>

          {error && <Alert type="danger">{error}</Alert>}

          <form onSubmit={submit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-control" name="name" placeholder="Dr. Jane Smith" value={form.name} onChange={handle} required minLength={2} />
              </div>
              <div className="form-group">
                <label className="form-label">Institution</label>
                <input className="form-control" name="institution" placeholder="University / Organisation" value={form.institution} onChange={handle} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input type="email" className="form-control" name="email" placeholder="you@university.edu" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input type="password" className="form-control" name="password" placeholder="Minimum 6 characters" value={form.password} onChange={handle} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="tel" className="form-control" name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={handle} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <div className="auth-switch" style={{ marginTop: 24 }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--navy)', fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
