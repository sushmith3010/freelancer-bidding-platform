import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '📋', title: 'Post Projects', desc: 'Clients post projects with required skills and budget. Matched freelancers get notified instantly.' },
  { icon: '💼', title: 'Smart Bidding', desc: 'Freelancers compete with price, timeline, and proposals. Clients pick the best fit.' },
  { icon: '🔒', title: 'Escrow Payments', desc: 'Milestone payments held securely via Razorpay. Funds release only on approval.' },
  { icon: '💬', title: 'Real-time Chat', desc: 'Built-in project chat rooms with file and image sharing via Socket.IO.' },
  { icon: '⭐', title: 'Portfolio & Ratings', desc: 'Freelancers build reputation through portfolio items and verified star ratings.' },
  { icon: '🛡️', title: 'Admin Dispute', desc: 'Fair dispute resolution with admin-controlled release or refund decisions.' },
];

const stats = [
  { value: '10K+', label: 'Freelancers' },
  { value: '5K+', label: 'Projects Posted' },
  { value: '₹2Cr+', label: 'Payments Processed' },
  { value: '98%', label: 'Satisfaction Rate' },
];

export default function Home() {
  const { user } = useAuth();
  return (
    <div>
      {/* Hero */}
      <div style={s.hero}>
        <div style={s.heroInner}>
          <div style={s.heroBadge}>🚀 The #1 Freelancer Bidding Platform</div>
          <h1 style={s.heroTitle}>
            Connect. Bid. <span style={s.heroHighlight}>Build.</span>
          </h1>
          <p style={s.heroSub}>
            Where top clients meet skilled freelancers. Post projects, submit bids,<br />
            work with milestone payments and real-time collaboration.
          </p>
          <div style={s.heroBtns}>
            {!user ? (
              <>
                <Link to="/register" style={s.primaryBtn}>Get Started Free →</Link>
                <Link to="/login" style={s.outlineBtn}>Login</Link>
              </>
            ) : (
              <Link to="/projects" style={s.primaryBtn}>Browse Projects →</Link>
            )}
          </div>
          {/* Stats */}
          <div style={s.statsRow}>
            {stats.map(stat => (
              <div key={stat.label} style={s.statItem}>
                <div style={s.statValue}>{stat.value}</div>
                <div style={s.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative blobs */}
        <div style={s.blob1} />
        <div style={s.blob2} />
      </div>

      {/* Wave */}
      <div style={s.wave}>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: '60px' }}>
          <path fill="#f0f2f5" d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
        </svg>
      </div>

      {/* Features */}
      <div style={s.featuresSection}>
        <div style={s.sectionHeader}>
          <h2 style={s.sectionTitle}>Everything you need to freelance</h2>
          <p style={s.sectionSub}>A complete end-to-end platform with all the tools for clients and freelancers.</p>
        </div>
        <div style={s.featuresGrid}>
          {features.map((f, i) => (
            <div key={f.title} style={{ ...s.featureCard, animationDelay: `${i * 0.08}s` }} className="animate-fade-up card-hover">
              <div style={s.featureIcon}>{f.icon}</div>
              <h3 style={s.featureTitle}>{f.title}</h3>
              <p style={s.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Banner */}
      <div style={s.ctaBanner}>
        <h2 style={s.ctaTitle}>Ready to start building?</h2>
        <p style={s.ctaSub}>Join thousands of freelancers and clients already on FreelanceHub.</p>
        {!user && (
          <div style={s.heroBtns}>
            <Link to="/register" style={{ ...s.primaryBtn, background: '#fff', color: '#e94560' }}>Create Free Account</Link>
            <Link to="/login" style={{ ...s.outlineBtn, borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }}>Sign In</Link>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer style={s.footer}>
        <p>© 2024 FreelanceHub. Built with MERN + Socket.IO + Razorpay.</p>
      </footer>
    </div>
  );
}

const s = {
  hero: { background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    padding: '90px 20px 0', position: 'relative', overflow: 'hidden', minHeight: '580px' },
  heroInner: { maxWidth: '860px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 2, paddingBottom: '60px' },
  heroBadge: { display: 'inline-block', background: 'rgba(233,69,96,0.15)', border: '1px solid rgba(233,69,96,0.3)',
    color: '#e94560', padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600', marginBottom: '24px' },
  heroTitle: { fontSize: 'clamp(2.4rem, 6vw, 4rem)', fontWeight: '800', color: '#fff',
    lineHeight: 1.15, marginBottom: '20px', letterSpacing: '-1px' },
  heroHighlight: { background: 'linear-gradient(135deg, #e94560, #ff6b9d)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', lineHeight: 1.7,
    marginBottom: '36px', maxWidth: '600px', margin: '0 auto 36px' },
  heroBtns: { display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '48px' },
  primaryBtn: { background: '#e94560', color: '#fff', padding: '13px 28px', borderRadius: '8px',
    fontWeight: '700', fontSize: '1rem', transition: 'all 0.2s', display: 'inline-block',
    boxShadow: '0 4px 20px rgba(233,69,96,0.4)' },
  outlineBtn: { background: 'transparent', color: '#fff', padding: '13px 28px', borderRadius: '8px',
    fontWeight: '600', fontSize: '1rem', border: '2px solid rgba(255,255,255,0.3)',
    transition: 'all 0.2s', display: 'inline-block' },
  statsRow: { display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' },
  statItem: { textAlign: 'center' },
  statValue: { fontSize: '1.8rem', fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', fontWeight: '500', marginTop: '2px' },
  blob1: { position: 'absolute', top: '-80px', right: '-80px', width: '380px', height: '380px',
    background: 'radial-gradient(circle, rgba(233,69,96,0.18) 0%, transparent 70%)', borderRadius: '50%' },
  blob2: { position: 'absolute', bottom: '0', left: '-60px', width: '300px', height: '300px',
    background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', borderRadius: '50%' },
  wave: { background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)', marginBottom: '-2px' },
  featuresSection: { background: '#f0f2f5', padding: '70px 20px' },
  sectionHeader: { textAlign: 'center', marginBottom: '48px' },
  sectionTitle: { fontSize: '2rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '12px' },
  sectionSub: { color: '#6b7280', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' },
  featuresGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '22px', maxWidth: '1100px', margin: '0 auto' },
  featureCard: { background: '#fff', borderRadius: '14px', padding: '28px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' },
  featureIcon: { fontSize: '2.2rem', marginBottom: '14px' },
  featureTitle: { fontSize: '1.05rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '8px' },
  featureDesc: { color: '#6b7280', fontSize: '0.9rem', lineHeight: 1.65 },
  ctaBanner: { background: 'linear-gradient(135deg, #e94560, #c73652)', padding: '70px 20px', textAlign: 'center' },
  ctaTitle: { fontSize: '2rem', fontWeight: '800', color: '#fff', marginBottom: '12px' },
  ctaSub: { color: 'rgba(255,255,255,0.85)', fontSize: '1rem', marginBottom: '32px' },
  footer: { background: '#1a1a2e', color: 'rgba(255,255,255,0.4)', padding: '24px 20px',
    textAlign: 'center', fontSize: '0.85rem' },
};
