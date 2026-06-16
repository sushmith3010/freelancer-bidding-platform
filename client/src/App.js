import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Projects from './pages/Projects';
import PostProject from './pages/PostProject';
import ProjectDetail from './pages/ProjectDetail';
import Chat from './pages/Chat';
import Portfolio from './pages/Portfolio';
import MyBids from './pages/MyBids';
import Admin from './pages/Admin';

const titles = {
  '/': 'FreelanceHub — Connect. Bid. Build.',
  '/login': 'Sign In — FreelanceHub',
  '/register': 'Create Account — FreelanceHub',
  '/projects': 'Browse Projects — FreelanceHub',
  '/post-project': 'Post a Project — FreelanceHub',
  '/my-bids': 'My Bids — FreelanceHub',
  '/admin': 'Admin Dashboard — FreelanceHub',
};

function TitleUpdater() {
  const location = useLocation();
  useEffect(() => {
    const base = location.pathname;
    document.title = titles[base] || 'FreelanceHub';
  }, [location]);
  return null;
}

function PrivateRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/projects" />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <TitleUpdater />
        <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/projects" element={<PrivateRoute><Projects /></PrivateRoute>} />
            <Route path="/post-project" element={<PrivateRoute role="client"><PostProject /></PrivateRoute>} />
            <Route path="/project/:id" element={<PrivateRoute><ProjectDetail /></PrivateRoute>} />
            <Route path="/chat/:room" element={<PrivateRoute><Chat /></PrivateRoute>} />
            <Route path="/portfolio/:freelancerId" element={<PrivateRoute><Portfolio /></PrivateRoute>} />
            <Route path="/my-bids" element={<PrivateRoute role="freelancer"><MyBids /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute role="admin"><Admin /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
