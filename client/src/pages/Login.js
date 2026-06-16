import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.container}>
      {/* Left branding panel */}
      <div style={s.panel}>
        <div style={s.panelInner}>
          <div style={s.logo}><span style={s.logoDot}>●</span> FreelanceHub</div>
          <h2 style={s.panelTitle}>Welcome back</h2>
          <p style={s.panelSub}>Connect with top clients and freelancers. Your next project awaits.</p>
          <div style={s.testimonial}>
            <p style={s.quote}>"FreelanceHub made it so easy to find quality projects and get paid on time."</p>
            <div style={s.reviewer}>
              <div style={s.reviewerAvatar}>R</div>
              <div>
                <div style={s.reviewerName}>Rahul S.</div>
                <div style={s.reviewerRole}>Freelance Developer</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={s.formPanel}>
        <div style={s.formCard} className="animate-fade-up">
          <h2 style={s.formTitle}>Sign in</h2>
          <p style={s.formSub}>Don't have an account? <Link to="/register" style={s.formLink}>Register free</Link></p>

          {error && <div className="toast toast-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Email address</label>
              <input type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" placeholder="Enter your password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}
              style={{ marginTop: '8px', fontSize: '1rem', padding: '13px' }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const s = {
  container: { display: 'flex', minHeight: '100vh' },
  panel: { flex: '1', background: 'linear-gradient(135deg, #1a1a2e, #0f3460)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px',
    '@media(max-width:768px)': { display: 'none' } },
  panelInner: { maxWidth: '400px', color: '#fff' },
  logo: { fontSize: '1.4rem', fontWeight: '800', marginBottom: '48px', display: 'flex', alignItems: 'center', gap: '8px' },
  logoDot: { color: '#e94560' },
  panelTitle: { fontSize: '2.2rem', fontWeight: '800', marginBottom: '14px', lineHeight: 1.2 },
  panelSub: { color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: '48px' },
  testimonial: { background: 'rgba(255,255,255,0.07)', borderRadius: '12px', padding: '24px', border: '1px solid rgba(255,255,255,0.1)' },
  quote: { color: 'rgba(255,255,255,0.85)', fontStyle: 'italic', lineHeight: 1.65, marginBottom: '16px', fontSize: '0.95rem' },
  reviewer: { display: 'flex', alignItems: 'center', gap: '12px' },
  reviewerAvatar: { width: '38px', height: '38px', borderRadius: '50%', background: '#e94560',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' },
  reviewerName: { fontWeight: '600', fontSize: '0.9rem' },
  reviewerRole: { color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' },
  formPanel: { flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 20px', background: '#f0f2f5' },
  formCard: { background: '#fff', borderRadius: '16px', padding: '40px', width: '100%',
    maxWidth: '420px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' },
  formTitle: { fontSize: '1.7rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' },
  formSub: { color: '#6b7280', fontSize: '0.9rem', marginBottom: '28px' },
  formLink: { color: '#e94560', fontWeight: '600' },
};
