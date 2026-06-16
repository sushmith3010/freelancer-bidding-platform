import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'freelancer', skills: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) };
      const user = await register(payload);
      navigate(user.role === 'admin' ? '/admin' : '/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={s.container}>
      {/* Left branding panel */}
      <div style={s.panel}>
        <div style={s.panelInner}>
          <div style={s.logo}><span style={s.logoDot}>●</span> FreelanceHub</div>
          <h2 style={s.panelTitle}>Start earning or building today</h2>
          <p style={s.panelSub}>Join thousands of freelancers and clients on the most trusted bidding platform.</p>
          <div style={s.perksBox}>
            {['✓  Free to join — no hidden fees', '✓  Secure milestone escrow payments', '✓  Real-time chat & file sharing', '✓  Verified ratings and reviews'].map(p => (
              <div key={p} style={s.perk}>{p}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div style={s.formPanel}>
        <div style={s.formCard} className="animate-fade-up">
          <h2 style={s.formTitle}>Create account</h2>
          <p style={s.formSub}>Already have one? <Link to="/login" style={s.formLink}>Sign in</Link></p>

          {error && <div className="toast toast-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Full Name</label>
              <input placeholder="John Doe"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field">
              <label>Email address</label>
              <input type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" placeholder="Min 6 characters"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div className="field">
              <label>I am a</label>
              <div style={s.roleToggle}>
                {['freelancer', 'client'].map(r => (
                  <button type="button" key={r} onClick={() => setForm({ ...form, role: r })}
                    style={{ ...s.roleBtn, ...(form.role === r ? s.roleBtnActive : {}) }}>
                    {r === 'freelancer' ? '💼 Freelancer' : '🏢 Client'}
                  </button>
                ))}
              </div>
            </div>
            {form.role === 'freelancer' && (
              <div className="field">
                <label>Skills</label>
                <input placeholder="e.g. React, Node.js, Python (comma separated)"
                  value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} />
              </div>
            )}
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}
              style={{ marginTop: '8px', fontSize: '1rem', padding: '13px' }}>
              {loading ? 'Creating account...' : 'Create Account →'}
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
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' },
  panelInner: { maxWidth: '400px', color: '#fff' },
  logo: { fontSize: '1.4rem', fontWeight: '800', marginBottom: '48px', display: 'flex', alignItems: 'center', gap: '8px' },
  logoDot: { color: '#e94560' },
  panelTitle: { fontSize: '2rem', fontWeight: '800', marginBottom: '14px', lineHeight: 1.2 },
  panelSub: { color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: '36px' },
  perksBox: { display: 'flex', flexDirection: 'column', gap: '12px' },
  perk: { color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', fontWeight: '500' },
  formPanel: { flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 20px', background: '#f0f2f5', overflowY: 'auto' },
  formCard: { background: '#fff', borderRadius: '16px', padding: '40px', width: '100%',
    maxWidth: '420px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' },
  formTitle: { fontSize: '1.7rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' },
  formSub: { color: '#6b7280', fontSize: '0.9rem', marginBottom: '28px' },
  formLink: { color: '#e94560', fontWeight: '600' },
  roleToggle: { display: 'flex', gap: '10px' },
  roleBtn: { flex: 1, padding: '10px', borderRadius: '8px', border: '2px solid #e5e7eb',
    background: '#fff', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
    fontFamily: 'Inter, sans-serif', transition: 'all 0.2s', color: '#6b7280' },
  roleBtnActive: { border: '2px solid #e94560', background: 'rgba(233,69,96,0.06)', color: '#e94560' },
};
