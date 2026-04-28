import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, loggedIn, admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const adminLinks = [
    ['/dashboard',  '🏛', 'Dashboard'],
    ['/conferences','🎓', 'Conferences'],
    ['/admin/papers','📄','Papers'],
    ['/admin/reviews','🔍','Reviews'],
    ['/admin/users', '👥','Users'],
  ];

  const participantLinks = [
    ['/',                '🏠', 'Home'],
    ['/conferences',     '🎓', 'Conferences'],
    ['/my-registrations','📋', 'Registrations'],
    ['/my-papers',       '📄', 'My Papers'],
    ['/my-reviews',      '🔍', 'Reviews'],
  ];

  const publicLinks = [
    ['/',            '🏠', 'Home'],
    ['/conferences', '🎓', 'Conferences'],
  ];

  const links = loggedIn ? (admin ? adminLinks : participantLinks) : publicLinks;

  const handleLogout = () => {
    logout();
    toast('Signed out successfully.');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-brand" onClick={() => navigate(loggedIn ? (admin ? '/dashboard' : '/') : '/')}>
          Conference<span>Hub</span>
        </div>

        <div className="navbar-nav">
          {links.map(([path, icon, label]) => (
            <button
              key={path}
              className={`nav-link ${location.pathname === path ? 'active' : ''}`}
              onClick={() => navigate(path)}
            >
              {icon} <span>{label}</span>
            </button>
          ))}
        </div>

        <div>
          {loggedIn ? (
            <div className="navbar-user">
              <div className="avatar" onClick={() => navigate('/profile')} title="My Profile">
                {user?.name?.[0]}
              </div>
              <button className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,.6)' }} onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,.7)' }} onClick={() => navigate('/login')}>Sign In</button>
              <button className="btn btn-gold btn-sm" onClick={() => navigate('/signup')}>Get Started</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
