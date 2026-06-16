import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Portfolio() {
  const { freelancerId } = useParams();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [freelancer, setFreelancer] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', link: '' });
  const [image, setImage] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [tab, setTab] = useState('portfolio');

  const isOwner = user?._id === freelancerId;

  useEffect(() => {
    api.get(`/portfolio/${freelancerId}`).then(r => setItems(r.data));
    api.get(`/portfolio/reviews/${freelancerId}`).then(r => setReviews(r.data));
  }, [freelancerId]);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const notify = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const addItem = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (image) formData.append('image', image);
      await api.post('/portfolio', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      notify('Portfolio item added!');
      const r = await api.get(`/portfolio/${freelancerId}`);
      setItems(r.data);
      setForm({ title: '', description: '', link: '' });
      setImage(null);
    } catch (err) { notify(err.response?.data?.message || 'Error adding item', 'error'); }
  };

  const initials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div>
      {/* Profile Header */}
      <div style={s.profileBanner}>
        <div style={s.bannerInner}>
          <div style={s.avatarLarge}>{initials(user?.name || 'F')}</div>
          <div style={s.profileInfo}>
            <h2 style={s.profileName}>{isOwner ? user?.name : 'Freelancer'}</h2>
            <div style={s.profileMeta}>
              {avgRating && (
                <span style={s.ratingBadge}>
                  ⭐ {avgRating} <span style={{ opacity: 0.7 }}>({reviews.length} reviews)</span>
                </span>
              )}
              {!avgRating && <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>No reviews yet</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="page">
        {msg.text && <div className={`toast toast-${msg.type}`}>{msg.text}</div>}

        {/* Add Portfolio Item (owner only) */}
        {isOwner && (
          <div className="section-card">
            <h3 style={s.sectionTitle}>+ Add Portfolio Item</h3>
            <form onSubmit={addItem}>
              <div style={s.row2}>
                <div className="field" style={{ flex: 1 }}>
                  <label>Project Title</label>
                  <input placeholder="e.g. E-commerce Website"
                    value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Project Link (optional)</label>
                  <input placeholder="https://..."
                    value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Description</label>
                <textarea placeholder="Briefly describe what you built..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="field">
                <label>Cover Image (optional)</label>
                <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])}
                  style={{ fontSize: '0.9rem' }} />
              </div>
              <button className="btn btn-primary" type="submit">Add to Portfolio</button>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div style={s.tabs}>
          {['portfolio', 'reviews'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }}>
              {t === 'portfolio' ? `📁 Portfolio (${items.length})` : `⭐ Reviews (${reviews.length})`}
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        {tab === 'portfolio' && (
          <div style={s.grid}>
            {items.length === 0 ? (
              <div style={s.empty}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📁</div>
                <h3 style={s.emptyTitle}>No portfolio items yet</h3>
                {isOwner && <p style={{ color: '#6b7280' }}>Add your first project above to showcase your work.</p>}
              </div>
            ) : items.map((item, i) => (
              <div key={item._id} style={{ ...s.card, animationDelay: `${i * 0.07}s` }} className="animate-fade-up card-hover">
                {item.imageUrl ? (
                  <img src={`http://localhost:5000${item.imageUrl}`} alt={item.title} style={s.cardImg} />
                ) : (
                  <div style={s.cardImgPlaceholder}>💼</div>
                )}
                <div style={s.cardBody}>
                  <h4 style={s.cardTitle}>{item.title}</h4>
                  {item.description && <p style={s.cardDesc}>{item.description}</p>}
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer"
                      style={s.cardLink}>View Project →</a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reviews */}
        {tab === 'reviews' && (
          <div>
            {reviews.length === 0 ? (
              <div className="section-card" style={{ textAlign: 'center', padding: '48px' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>⭐</div>
                <h3 style={s.emptyTitle}>No reviews yet</h3>
                <p style={{ color: '#6b7280' }}>Reviews appear after project completion.</p>
              </div>
            ) : reviews.map((r, i) => (
              <div key={r._id} style={{ ...s.reviewCard, animationDelay: `${i * 0.06}s` }} className="animate-fade-up">
                <div style={s.reviewHeader}>
                  <div style={s.reviewerInfo}>
                    <div style={s.reviewerAvatar}>{r.reviewer?.name?.[0]?.toUpperCase() || '?'}</div>
                    <div>
                      <div style={s.reviewerName}>{r.reviewer?.name}</div>
                      <div style={s.reviewProject}>{r.project?.title}</div>
                    </div>
                  </div>
                  <div style={s.stars}>{'⭐'.repeat(r.rating)}<span style={s.ratingNum}>{r.rating}/5</span></div>
                </div>
                {r.comment && <p style={s.comment}>{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  profileBanner: { background: 'linear-gradient(135deg, #1a1a2e, #0f3460)', padding: '48px 20px 40px' },
  bannerInner: { maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '24px' },
  avatarLarge: { width: '80px', height: '80px', borderRadius: '50%', background: '#e94560',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '800', fontSize: '1.6rem', border: '3px solid rgba(255,255,255,0.2)', flexShrink: 0 },
  profileInfo: { color: '#fff' },
  profileName: { fontSize: '1.8rem', fontWeight: '800', marginBottom: '8px' },
  profileMeta: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  ratingBadge: { background: 'rgba(255,255,255,0.12)', padding: '4px 14px', borderRadius: '20px',
    fontSize: '0.9rem', fontWeight: '600' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '20px' },
  row2: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  tabs: { display: 'flex', gap: '4px', marginBottom: '20px', background: '#fff', padding: '4px',
    borderRadius: '10px', border: '1px solid #e5e7eb', width: 'fit-content' },
  tab: { padding: '8px 20px', borderRadius: '7px', border: 'none', background: 'transparent',
    cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', color: '#6b7280',
    fontFamily: 'Inter, sans-serif', transition: 'all 0.2s' },
  tabActive: { background: '#1a1a2e', color: '#fff' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' },
  card: { background: '#fff', borderRadius: '14px', overflow: 'hidden',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' },
  cardImg: { width: '100%', height: '160px', objectFit: 'cover', display: 'block' },
  cardImgPlaceholder: { width: '100%', height: '120px', background: '#f3f4f6',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' },
  cardBody: { padding: '16px' },
  cardTitle: { fontWeight: '700', color: '#1a1a2e', marginBottom: '6px', fontSize: '1rem' },
  cardDesc: { color: '#6b7280', fontSize: '0.87rem', lineHeight: 1.6, marginBottom: '10px' },
  cardLink: { color: '#e94560', fontSize: '0.85rem', fontWeight: '600' },
  empty: { gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px' },
  emptyTitle: { fontSize: '1.2rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '8px' },
  reviewCard: { background: '#fff', borderRadius: '14px', padding: '20px', marginBottom: '14px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' },
  reviewHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '12px', flexWrap: 'wrap', gap: '8px' },
  reviewerInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  reviewerAvatar: { width: '38px', height: '38px', borderRadius: '50%', background: '#1a1a2e',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700' },
  reviewerName: { fontWeight: '700', color: '#1a1a2e', fontSize: '0.95rem' },
  reviewProject: { color: '#9ca3af', fontSize: '0.8rem', marginTop: '2px' },
  stars: { display: 'flex', alignItems: 'center', gap: '6px' },
  ratingNum: { fontSize: '0.82rem', color: '#6b7280', fontWeight: '600' },
  comment: { color: '#4b5563', fontSize: '0.9rem', lineHeight: 1.65, background: '#f9fafb',
    padding: '12px', borderRadius: '8px', borderLeft: '3px solid #fbbf24' },
};
