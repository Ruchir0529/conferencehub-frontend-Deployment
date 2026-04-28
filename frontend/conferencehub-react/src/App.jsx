import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import './styles/global.css';

// Pages
import Home               from './pages/Home';
import Login              from './pages/auth/Login';
import Signup             from './pages/auth/Signup';
import ConferencesList    from './pages/ConferencesList';
import ConferenceDetail   from './pages/ConferenceDetail';

// Participant
import MyRegistrations    from './pages/participant/MyRegistrations';
import MyPapers           from './pages/participant/MyPapers';
import SubmitPaper        from './pages/participant/SubmitPaper';
import MyReviews          from './pages/participant/MyReviews';
import ProfilePage        from './pages/participant/Profile';

// Admin
import AdminDashboard     from './pages/admin/AdminDashboard';
import AdminPapers        from './pages/admin/AdminPapers';
import AdminReviews       from './pages/admin/AdminReviews';
import AdminUsers         from './pages/admin/AdminUsers';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Navbar />
          <Routes>
            {/* Public */}
            <Route path="/"                  element={<Home />} />
            <Route path="/login"             element={<Login />} />
            <Route path="/signup"            element={<Signup />} />
            <Route path="/conferences"       element={<ConferencesList />} />
            <Route path="/conferences/:id"   element={<ConferenceDetail />} />

            {/* Participant (protected) */}
            <Route path="/my-registrations"  element={<ProtectedRoute><MyRegistrations /></ProtectedRoute>} />
            <Route path="/my-papers"         element={<ProtectedRoute><MyPapers /></ProtectedRoute>} />
            <Route path="/submit-paper"      element={<ProtectedRoute><SubmitPaper /></ProtectedRoute>} />
            <Route path="/my-reviews"        element={<ProtectedRoute><MyReviews /></ProtectedRoute>} />
            <Route path="/profile"           element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* Admin (protected + adminOnly) */}
            <Route path="/dashboard"         element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/papers"      element={<ProtectedRoute adminOnly><AdminPapers /></ProtectedRoute>} />
            <Route path="/admin/reviews"     element={<ProtectedRoute adminOnly><AdminReviews /></ProtectedRoute>} />
            <Route path="/admin/users"       element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
