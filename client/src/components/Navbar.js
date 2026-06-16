import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); setOpen(false); };

  const isActive = (path) => location.pathname === path;

  const navLinks = user ? [
    { to: '/projects', label: 'Projects', show: true },
    { to: '/post-project', label: '+ Post Project', show: user.role === 'client' },
    { to: '/my-bids', label: 'My Bids', show: user.role === 'freelancer' },
    { to: `/portfolio/${user._id}`, label: 'Portfolio', show: user.role === 'freelancer' },
    { to: '/admin', label: '⚙ Admin', show: user.role === 'admin' },
  ].filter(l => l.show) : [];

  return (
    <nav style={s.nav}>
      <div style={s.inner}>
        <Link to="/" style={s.brand} onClick={() => setOpen(false)}>
          <span style={s.brandDot}>●</span> FreelanceHub
        </Link>

        {/* Desktop links */}
        <div style={s.desktopLinks}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} style={{ ...s.link, ...(isActive(l.to) ? s.activeLink : {}) }}>
              {l.label}
            </Link>
          ))}
          {!user ? (
            <>
              <Link to="/login" style={{ ...s.link, ...(isActive('/login') ? s.activeLink : {}) }}>Login</Link>
              <Link to="/register" style={s.registerBtn}>Get Started</Link>
            </>
          ) : (
            <div style={s.userArea}>
              <div style={s.avatar}>{user.name[0].toUpperCase()}</div>
              <span style={s.userName}>{user.name.split(' ')[0]}</span>
              <button onClick={handleLogout} style={s.logoutBtn}>Logout</button>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button style={s.hamburger} onClick={() => setOpen(!open)} aria-label="menu">
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={s.mobileMenu}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} style={s.mobileLink} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          {!user ? (
            <>
              <Link to="/login" style={s.mobileLink} onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register" style={s.mobileLink} onClick={() => setOpen(false)}>Register</Link>
            </>
          ) : (
            <button onClick={handleLogout} style={{ ...s.mobileLink, border: 'none', cursor: 'pointer', textAlign: 'left', background: 'none', color: '#ef4444', fontFamily: 'Inter, sans-serif' }}>
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
}

const s = {
  nav: { background: 'rgba(26,26,46,0.97)', backdropFilter: 'blur(12px)', position: 'sticky',
    top: 0, zIndex: 100, borderBottom: '1px solid rgba(255,255,255,0.08)' },
  inner: { maxWidth: '1200px', margin: '0 auto', padding: '0 20px', height: '62px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: '#fff', fontWeight: '800', fontSize: '1.25rem', letterSpacing: '-0.3px',
    display: 'flex', alignItems: 'center', gap: '6px' },
  brandDot: { color: '#e94560', fontSize: '0.7rem' },
  desktopLinks: { display: 'flex', alignItems: 'center', gap: '4px',
    '@media(max-width:640px)': { display: 'none' } },
  link: { color: 'rgba(255,255,255,0.75)', padding: '6px 12px', borderRadius: '6px',
    fontSize: '0.9rem', fontWeight: '500', transition: 'all 0.2s', display: 'none' },
  activeLink: { color: '#fff', background: 'rgba(233,69,96,0.15)' },
  registerBtn: { background: '#e94560', color: '#fff', padding: '7px 16px', borderRadius: '7px',
    fontWeight: '600', fontSize: '0.88rem', marginLeft: '4px', transition: 'all 0.2s' },
  userArea: { display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '8px' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', background: '#e94560',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '700', fontSize: '0.9rem' },
  userName: { color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', fontWeight: '500' },
  logoutBtn: { background: 'transparent', border: '1px solid rgba(255,255,255,0.2)',
    color: 'rgba(255,255,255,0.7)', padding: '5px 12px', borderRadius: '6px',
    cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', transition: 'all 0.2s' },
  hamburger: { display: 'none', background: 'none', border: 'none', color: '#fff',
    fontSize: '1.4rem', cursor: 'pointer', padding: '4px 8px' },
  mobileMenu: { display: 'none', flexDirection: 'column', padding: '12px 20px 16px',
    borderTop: '1px solid rgba(255,255,255,0.08)', gap: '4px' },
  mobileLink: { color: 'rgba(255,255,255,0.8)', padding: '10px 12px', borderRadius: '6px',
    fontSize: '0.95rem', fontWeight: '500', display: 'block' },
};

// Inject responsive styles
const style = document.createElement('style');
style.textContent = `
  @media (min-width: 641px) {
    nav a[href], nav .btn-logout { display: flex !important; }
    .nav-desktop { display: flex !important; }
  }
  @media (max-width: 640px) {
    .nav-hamburger { display: block !important; }
    .nav-mobile-menu { display: flex !important; }
  }
`;
if (!document.getElementById('nav-responsive')) {
  style.id = 'nav-responsive';
  document.head.appendChild(style);
}
