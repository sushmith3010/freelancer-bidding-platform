import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function MyBids() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bids/my').then(r => setBids(r.data)).finally(() => setLoading(false));
  }, []);

  const statusClass = { pending: 'badge-pending', accepted: 'badge-accepted', rejected: 'badge-rejected' };

  if (loading) return (
    <div className="page-narrow">
      <h2 style={s.pageTitle}>My Bids</h2>
      {Array(3).fill(0).map((_, i) => (
        <div key={i} style={s.card}>
          <div className="skeleton" style={{ height: '20px', width: '60%', marginBottom: '10px' }} />
          <div className="skeleton" style={{ height: '14px', width: '40%', marginBottom: '8px' }} />
          <div className="skeleton" style={{ height: '14px', width: '90%' }} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="page-narrow">
      <div style={s.header}>
        <div>
          <h2 style={s.pageTitle}>My Bids</h2>
          <p style={s.pageSub}>{bids.length} bid{bids.length !== 1 ? 's' : ''} submitted</p>
        </div>
      </div>

      {bids.length === 0 ? (
        <div className="section-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>💼</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '8px' }}>No bids yet</h3>
          <p style={{ color: '#6b7280', marginBottom: '20px' }}>Browse open projects and submit your first bid.</p>
          <Link to="/projects" className="btn btn-primary">Browse Projects →</Link>
        </div>
      ) : (
        bids.map((b, i) => (
          <div key={b._id} style={{ ...s.card, animationDelay: `${i * 0.07}s` }} className="animate-fade-up">
            <div style={s.cardHeader}>
              <Link to={`/project/${b.project?._id}`} style={s.projectTitle}>
                {b.project?.title || 'Project'}
              </Link>
              <span className={`badge ${statusClass[b.status] || 'badge-pending'}`}>
                {b.status}
              </span>
            </div>
            <div style={s.metaRow}>
              <span style={s.meta}>💰 ₹{b.price?.toLocaleString()}</span>
              <span style={s.meta}>📅 {b.timeline} days</span>
              <span style={s.meta}>🏷 Budget: ₹{b.project?.budget?.toLocaleString()}</span>
            </div>
            <p style={s.proposal}>{b.proposal}</p>
            <div style={s.cardFooter}>
              <Link to={`/project/${b.project?._id}`} className="btn btn-navy btn-sm">View Project →</Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  pageTitle: { fontSize: '1.7rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '4px' },
  pageSub: { color: '#6b7280', fontSize: '0.9rem' },
  card: { background: '#fff', borderRadius: '14px', padding: '22px', marginBottom: '16px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' },
  projectTitle: { fontSize: '1.05rem', fontWeight: '700', color: '#1a1a2e', transition: 'color 0.2s' },
  metaRow: { display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '12px' },
  meta: { fontSize: '0.85rem', color: '#6b7280', fontWeight: '500' },
  proposal: { color: '#4b5563', fontSize: '0.9rem', lineHeight: 1.65, marginBottom: '16px',
    background: '#f9fafb', padding: '12px', borderRadius: '8px', borderLeft: '3px solid #e5e7eb' },
  cardFooter: { display: 'flex', justifyContent: 'flex-end' },
};
