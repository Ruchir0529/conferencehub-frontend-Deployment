import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Profile, Registrations, Papers, Reviews } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Badge, Spinner, StatCard, Alert, fmtDate } from '../../components/UI';

export default function ProfilePage() {
  const [user, setUser]       = useState(null);
  const [stats, setStats]     = useState({});
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({});
  const [pwForm, setPwForm]   = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg]     = useState(null);
  const [saving, setSaving]   = useState(false);
  const { logout }            = useAuth();
  const toast                 = useToast();
  const navigate              = useNavigate();

  const load = async () => {
    try {
      const [u, regs, papers, reviews] = await Promise.all([Profile.get(), Registrations.mine().catch(() => ({ data: [] })), Papers.mine().catch(() => ({ data: [] })), Reviews.mine().catch(() => ({ data: [] }))]);
      setUser(u.data); setForm({ name: u.data.name, institution: u.data.institution || '', phone: u.data.phone || '' });
      setStats({ regs: regs.data.length, papers: papers.data.length, accepted: papers.data.filter(p => p.status === 'ACCEPTED').length, reviews: reviews.data.filter(r => r.reviewStatus === 'COMPLETED').length });
    } catch (_) {}
  };

  useEffect(() => { load(); }, []);

  const saveProfile = async () => {
    setSaving(true);
    try { await Profile.update(form); toast('Profile updated!'); setEditing(false); load(); }
    catch (e) { toast(e.response?.data?.message || e.message, 'error'); }
    finally { setSaving(false); }
  };

  const changePw = async e => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwMsg({ type: 'danger', text: 'Passwords do not match.' }); return; }
    try {
      await Profile.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg({ type: 'success', text: '✓ Password changed.' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) { setPwMsg({ type: 'danger', text: e.response?.data?.message || e.message }); }
  };

  if (!user) return <div className="container page"><Spinner /></div>;

  return (
    <div className="container page" style={{ maxWidth: 800 }}>
      <div className="page-header"><h1>My Profile</h1><p>Manage your account and preferences</p></div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

        {/* Identity Card */}
        <div className="card" style={{ gridColumn: '1/-1' }}>
          <div className="card-body">
            <div className="flex-between" style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div className="avatar" style={{ width: 68, height: 68, fontSize: '1.8rem', background: 'var(--navy)' }}>{user.name[0]}</div>
                <div>
                  <h3 style={{ margin: 0 }}>{user.name}</h3>
                  <p style={{ margin: '4px 0 0', color: 'var(--text-light)' }}>{user.email}</p>
                  <Badge status={user.role} />
                </div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => setEditing(!editing)}>
                {editing ? '✕ Cancel' : '✏ Edit Profile'}
              </button>
            </div>

            {editing ? (
              <>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required /></div>
                  <div className="form-group"><label className="form-label">Institution</label><input className="form-control" value={form.institution} onChange={e => setForm(f => ({ ...f, institution: e.target.value }))} /></div>
                </div>
                <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
                <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
              </>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
                {[['Institution', user.institution], ['Phone', user.phone], ['Member Since', fmtDate(user.createdAt)]].map(([k, v]) => (
                  <div key={k}><div className="section-title-sm">{k}</div><div>{v || '—'}</div></div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Activity */}
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: 16 }}>Activity Summary</h3>
            <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <StatCard value={stats.regs}     label="Conferences" />
              <StatCard value={stats.papers}   label="Papers" />
              <StatCard value={stats.accepted} label="Accepted" color="var(--success)" />
              <StatCard value={stats.reviews}  label="Reviews Done" color="var(--gold)" />
            </div>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[['📄 View My Papers', '/my-papers'], ['📋 View Registrations', '/my-registrations'], ['🔍 View My Reviews', '/my-reviews']].map(([label, path]) => (
                <button key={path} className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => navigate(path)}>{label}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="card">
          <div className="card-body">
            <h3 style={{ marginBottom: 16 }}>Change Password</h3>
            {pwMsg && <Alert type={pwMsg.type}>{pwMsg.text}</Alert>}
            <form onSubmit={changePw}>
              <div className="form-group"><label className="form-label">Current Password</label><input type="password" className="form-control" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">New Password</label><input type="password" className="form-control" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} required minLength={6} /><div className="form-hint">Minimum 6 characters</div></div>
              <div className="form-group"><label className="form-label">Confirm New Password</label><input type="password" className="form-control" value={pwForm.confirmPassword} onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))} required /></div>
              <button type="submit" className="btn btn-primary">Update Password</button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
