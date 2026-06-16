import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

function SkeletonCard() {
  return (
    <div style={s.card}>
      <div className="skeleton" style={{ height: '22px', width: '70%', marginBottom: '12px' }} />
      <div className="skeleton" style={{ height: '14px', width: '100%', marginBottom: '6px' }} />
      <div className="skeleton" style={{ height: '14px', width: '80%', marginBottom: '16px' }} />
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
        {[60, 80, 50].map(w => <div key={w} className="skeleton" style={{ height: '22px', width: w }} />)}
      </div>
      <div className="skeleton" style={{ height: '36px', borderRadius: '8px' }} />
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    const params = skillFilter ? `?skills=${skillFilter}` : '';
    api.get(`/projects${params}`)
      .then(r => setProjects(r.data))
      .finally(() => setLoading(false));
  }, [skillFilter]);

  const daysLeft = (deadline) => {
    const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="page">
      {/* Header */}
      <div style={s.header}>
        <div>
          <h2 style={s.pageTitle}>Browse Projects</h2>
          <p style={s.pageSub}>{loading ? '...' : `${projects.length} open projects available`}</p>
        </div>
        <div style={s.headerRight}>
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input style={s.searchInput} placeholder="Filter by skill (e.g. React)..."
              value={skillFilter} onChange={e => setSkillFilter(e.target.value)} />
          </div>
          {user?.role === 'client' && (
            <Link to="/post-project" className="btn btn-primary">+ Post Project</Link>
          )}
        </div>
      </div>

      {/* Grid */}
      <div style={s.grid}>
        {loading ? (
          Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
        ) : projects.length === 0 ? (
          <div style={s.empty}>
            <div style={s.emptyIcon}>📭</div>
            <h3 style={s.emptyTitle}>No projects found</h3>
            <p style={s.emptyDesc}>
              {skillFilter ? `No open projects match "${skillFilter}". Try a different skill.` : 'No open projects yet. Check back soon!'}
            </p>
            {user?.role === 'client' && <Link to="/post-project" className="btn btn-primary" style={{ marginTop: '16px' }}>Post the First Project</Link>}
          </div>
        ) : (
          projects.map((p, i) => {
            const days = p.deadline ? daysLeft(p.deadline) : null;
            const urgent = days !== null && days <= 3;
            return (
              <div key={p._id} style={{ ...s.card, animationDelay: `${i * 0.06}s` }} className="animate-fade-up card-hover">
                <div style={s.cardTop}>
                  <span className={`badge badge-open`}>Open</span>
                  {days !== null && (
                    <span style={{ ...s.deadline, color: urgent ? '#ef4444' : '#6b7280' }}>
                      {urgent ? '🔥 ' : '📅 '}{days > 0 ? `${days}d left` : 'Deadline passed'}
                    </span>
                  )}
                </div>
                <h3 style={s.cardTitle}>{p.title}</h3>
                <p style={s.cardDesc}>{p.description.slice(0, 110)}{p.description.length > 110 ? '...' : ''}</p>
                <div style={s.tags}>
                  {p.skills.slice(0, 4).map(sk => <span key={sk} style={s.tag}>{sk}</span>)}
                  {p.skills.length > 4 && <span style={s.tag}>+{p.skills.length - 4}</span>}
                </div>
                <hr className="divider" />
                <div style={s.cardFooter}>
                  <div>
                    <div style={s.budget}>₹{p.budget.toLocaleString()}</div>
                    <div style={s.clientName}>by {p.client?.name}</div>
                  </div>
                  <Link to={`/project/${p._id}`} className="btn btn-navy btn-sm">View & Bid →</Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '28px', flexWrap: 'wrap', gap: '16px' },
  pageTitle: { fontSize: '1.7rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '4px' },
  pageSub: { color: '#6b7280', fontSize: '0.9rem' },
  headerRight: { display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' },
  searchWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  searchIcon: { position: 'absolute', left: '12px', fontSize: '0.9rem' },
  searchInput: { padding: '9px 12px 9px 36px', border: '1.5px solid #e5e7eb', borderRadius: '8px',
    fontSize: '0.9rem', width: '230px', fontFamily: 'Inter, sans-serif', transition: 'all 0.2s' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '20px' },
  card: { background: '#fff', borderRadius: '14px', padding: '22px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  deadline: { fontSize: '0.78rem', fontWeight: '600' },
  cardTitle: { fontSize: '1.05rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '8px', lineHeight: 1.3 },
  cardDesc: { color: '#6b7280', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '14px', flex: 1 },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' },
  tag: { background: '#f3f4f6', color: '#374151', padding: '3px 10px', borderRadius: '20px',
    fontSize: '0.78rem', fontWeight: '500' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  budget: { fontSize: '1.1rem', fontWeight: '800', color: '#1a1a2e' },
  clientName: { fontSize: '0.78rem', color: '#9ca3af', marginTop: '2px' },
  empty: { gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px' },
  emptyIcon: { fontSize: '3.5rem', marginBottom: '16px' },
  emptyTitle: { fontSize: '1.3rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '8px' },
  emptyDesc: { color: '#6b7280', fontSize: '0.95rem' },
};
