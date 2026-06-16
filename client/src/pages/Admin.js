import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [users, setUsers] = useState([]);
  const [resolution, setResolution] = useState({});
  const [feeInputs, setFeeInputs] = useState({});
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [tab, setTab] = useState('disputes');

  const notify = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3500);
  };

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data));
    api.get('/admin/disputes').then(r => setDisputes(r.data));
    api.get('/admin/users').then(r => setUsers(r.data));
  }, []);

  const resolveDispute = async (id, milestoneAction) => {
    try {
      await api.patch(`/admin/dispute/${id}/resolve`, { resolution: resolution[id] || 'Resolved by admin', milestoneAction });
      notify('Dispute resolved successfully!');
      const r = await api.get('/admin/disputes');
      setDisputes(r.data);
    } catch (err) { notify(err.response?.data?.message || 'Error', 'error'); }
  };

  const setFee = async (userId) => {
    try {
      await api.patch(`/admin/fee/${userId}`, { fee: Number(feeInputs[userId]) });
      notify('Platform fee updated!');
      const r = await api.get('/admin/users');
      setUsers(r.data);
    } catch { notify('Error updating fee', 'error'); }
  };

  const statCards = stats ? [
    { label: 'Total Users', value: stats.users, icon: '👥', color: '#3b82f6' },
    { label: 'Total Projects', value: stats.projects, icon: '📋', color: '#10b981' },
    { label: 'Open Disputes', value: stats.openDisputes, icon: '⚠️', color: '#ef4444' },
    { label: 'Active Rate', value: '98%', icon: '📈', color: '#f59e0b' },
  ] : [];

  return (
    <div className="page">
      <div style={s.pageHeader}>
        <h2 style={s.pageTitle}>Admin Dashboard</h2>
        <p style={s.pageSub}>Manage disputes, users, and platform fees</p>
      </div>

      {msg.text && <div className={`toast toast-${msg.type}`}>{msg.text}</div>}

      {/* Stat Cards */}
      <div style={s.statsGrid}>
        {statCards.map(c => (
          <div key={c.label} style={s.statCard} className="animate-fade-up card-hover">
            <div style={{ ...s.statIcon, background: c.color + '18', color: c.color }}>{c.icon}</div>
            <div style={s.statValue}>{c.value}</div>
            <div style={s.statLabel}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {['disputes', 'users'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }}>
            {t === 'disputes' ? `⚠️ Disputes (${disputes.filter(d => d.status === 'open').length})` : `👥 Users & Fees`}
          </button>
        ))}
      </div>

      {/* Disputes Tab */}
      {tab === 'disputes' && (
        <div className="section-card">
          {disputes.length === 0 ? (
            <div style={s.empty}>
              <div style={s.emptyIcon}>✅</div>
              <p style={s.emptyText}>No disputes — everything looks good!</p>
            </div>
          ) : disputes.map(d => (
            <div key={d._id} style={s.disputeCard}>
              <div style={s.disputeHeader}>
                <div>
                  <span style={s.projectName}>{d.project?.title}</span>
                  <span style={s.raisedBy}>by {d.raisedBy?.name} ({d.raisedBy?.email})</span>
                </div>
                <span className={`badge ${d.status === 'open' ? 'badge-disputed' : 'badge-completed'}`}>
                  {d.status}
                </span>
              </div>
              <p style={s.reason}>{d.reason}</p>
              {d.status === 'resolved' && d.resolution && (
                <p style={s.resolvedNote}>Resolution: {d.resolution}</p>
              )}
              {d.status === 'open' && (
                <div style={s.resolveRow}>
                  <input style={s.resolveInput} placeholder="Add resolution note (optional)..."
                    value={resolution[d._id] || ''}
                    onChange={e => setResolution({ ...resolution, [d._id]: e.target.value })} />
                  <button className="btn btn-success btn-sm" onClick={() => resolveDispute(d._id, 'release')}>
                    ✓ Release to Freelancer
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => resolveDispute(d._id, 'refund')}>
                    ↩ Refund to Client
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Platform Fee</th>
                <th>Set New Fee</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div style={s.userCell}>
                      <div style={s.userAvatar}>{u.name[0].toUpperCase()}</div>
                      <span style={{ fontWeight: '600' }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: '#6b7280', fontSize: '0.88rem' }}>{u.email}</td>
                  <td><span className={`badge badge-${u.role === 'admin' ? 'funded' : u.role === 'client' ? 'submitted' : 'open'}`}>{u.role}</span></td>
                  <td style={{ fontWeight: '700' }}>{u.platformFee}%</td>
                  <td>
                    <div style={s.feeRow}>
                      <input type="number" min="0" max="50" placeholder="%"
                        style={s.feeInput}
                        value={feeInputs[u._id] || ''}
                        onChange={e => setFeeInputs({ ...feeInputs, [u._id]: e.target.value })} />
                      <button className="btn btn-navy btn-sm" onClick={() => setFee(u._id)}>Set</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const s = {
  pageHeader: { marginBottom: '28px' },
  pageTitle: { fontSize: '1.7rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '4px' },
  pageSub: { color: '#6b7280', fontSize: '0.9rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' },
  statCard: { background: '#fff', borderRadius: '14px', padding: '22px', border: '1px solid #e5e7eb',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  statIcon: { width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '1.3rem', marginBottom: '12px' },
  statValue: { fontSize: '2rem', fontWeight: '800', color: '#1a1a2e', lineHeight: 1 },
  statLabel: { color: '#6b7280', fontSize: '0.85rem', marginTop: '6px', fontWeight: '500' },
  tabs: { display: 'flex', gap: '4px', marginBottom: '20px', background: '#fff', padding: '4px',
    borderRadius: '10px', border: '1px solid #e5e7eb', width: 'fit-content' },
  tab: { padding: '8px 20px', borderRadius: '7px', border: 'none', background: 'transparent',
    cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', color: '#6b7280',
    fontFamily: 'Inter, sans-serif', transition: 'all 0.2s' },
  tabActive: { background: '#1a1a2e', color: '#fff' },
  empty: { textAlign: 'center', padding: '48px 20px' },
  emptyIcon: { fontSize: '2.5rem', marginBottom: '10px' },
  emptyText: { color: '#6b7280', fontWeight: '500' },
  disputeCard: { border: '1px solid #e5e7eb', borderRadius: '10px', padding: '18px', marginBottom: '14px' },
  disputeHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '10px', flexWrap: 'wrap', gap: '8px' },
  projectName: { fontWeight: '700', color: '#1a1a2e', display: 'block', marginBottom: '2px' },
  raisedBy: { fontSize: '0.82rem', color: '#9ca3af' },
  reason: { color: '#4b5563', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '14px',
    background: '#fef9f0', padding: '10px 14px', borderRadius: '8px', borderLeft: '3px solid #f59e0b' },
  resolvedNote: { color: '#059669', fontSize: '0.85rem', fontStyle: 'italic', marginBottom: '8px' },
  resolveRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' },
  resolveInput: { padding: '7px 12px', border: '1.5px solid #e5e7eb', borderRadius: '7px',
    fontSize: '0.88rem', flex: 1, minWidth: '160px', fontFamily: 'Inter, sans-serif' },
  userCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  userAvatar: { width: '32px', height: '32px', borderRadius: '50%', background: '#e94560',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: '700', fontSize: '0.85rem', flexShrink: 0 },
  feeRow: { display: 'flex', gap: '6px', alignItems: 'center' },
  feeInput: { padding: '6px 10px', border: '1.5px solid #e5e7eb', borderRadius: '6px',
    width: '70px', fontSize: '0.88rem', fontFamily: 'Inter, sans-serif' },
};
