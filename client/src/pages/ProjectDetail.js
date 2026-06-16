import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [bids, setBids] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [bid, setBid] = useState({ price: '', timeline: '', proposal: '' });
  const [milestone, setMilestone] = useState({ title: '', amount: '', dueDate: '' });
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [disputeReason, setDisputeReason] = useState('');
  const [msg, setMsg] = useState({ text: '', type: 'success' });
  const [loading, setLoading] = useState(true);

  const notify = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: 'success' }), 4000);
  };

  const loadAll = async () => {
    try {
      const [pRes, bRes, mRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/bids/project/${id}`),
        api.get(`/milestones/project/${id}`)
      ]);
      setProject(pRes.data);
      setBids(bRes.data);
      setMilestones(mRes.data);
    } catch {
      notify('Failed to load project details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, [id]);

  const submitBid = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bids', { project: id, ...bid, price: Number(bid.price), timeline: Number(bid.timeline) });
      notify('Bid submitted successfully!');
      const r = await api.get(`/bids/project/${id}`);
      setBids(r.data);
      setBid({ price: '', timeline: '', proposal: '' });
    } catch (err) { notify(err.response?.data?.message || 'Failed to submit bid', 'error'); }
  };

  const acceptBid = async (bidId) => {
    try {
      await api.patch(`/bids/${bidId}/accept`);
      notify('Bid accepted! Freelancer has been notified.');
      loadAll();
    } catch (err) { notify(err.response?.data?.message || 'Error accepting bid', 'error'); }
  };

  const addMilestone = async (e) => {
    e.preventDefault();
    try {
      await api.post('/milestones', { project: id, ...milestone, amount: Number(milestone.amount) });
      notify('Milestone added!');
      const r = await api.get(`/milestones/project/${id}`);
      setMilestones(r.data);
      setMilestone({ title: '', amount: '', dueDate: '' });
    } catch (err) { notify(err.response?.data?.message || 'Error adding milestone', 'error'); }
  };

  const fundMilestone = async (msId) => {
    try {
      const { data } = await api.post(`/milestones/${msId}/fund`);
      const options = {
        key: data.key, amount: data.amount, currency: data.currency,
        name: 'FreelanceHub Escrow',
        description: 'Milestone Payment',
        handler: async (response) => {
          try {
            await api.post(`/milestones/${msId}/verify`, response);
            notify('Payment funded to escrow!');
            const r = await api.get(`/milestones/project/${id}`);
            setMilestones(r.data);
          } catch { notify('Payment verification failed', 'error'); }
        },
        theme: { color: '#e94560' }
      };
      new window.Razorpay(options).open();
    } catch (err) { notify(err.response?.data?.message || 'Error creating payment', 'error'); }
  };

  const milestoneAction = async (msId, action) => {
    try {
      await api.patch(`/milestones/${msId}/${action}`);
      notify(action === 'approve' ? 'Payment released to freelancer!' : 'Milestone marked as submitted!');
      loadAll();
    } catch (err) { notify(err.response?.data?.message || 'Error', 'error'); }
  };

  const raiseDispute = async () => {
    if (!disputeReason.trim()) return notify('Please describe the issue', 'error');
    try {
      await api.post('/admin/dispute', { project: id, reason: disputeReason });
      notify('Dispute raised. Admin will review shortly.');
      setDisputeReason('');
      loadAll();
    } catch (err) { notify(err.response?.data?.message || 'Error raising dispute', 'error'); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const revieweeId = isClient ? project.assignedFreelancer?._id : project.client?._id;
      await api.post('/portfolio/review', { project: id, reviewee: revieweeId, ...review });
      notify('Review submitted! Thank you.');
    } catch (err) { notify(err.response?.data?.message || 'Error submitting review', 'error'); }
  };

  if (loading) return <div style={styles.loading}>Loading project...</div>;
  if (!project) return <div style={styles.loading}>Project not found.</div>;

  const isClient = user?._id === project.client?._id;
  const isAssigned = user?._id === project.assignedFreelancer?._id;
  const canReview = project.status === 'completed' && (isClient || isAssigned);

  return (
    <div style={styles.container}>
      {msg.text && (
        <div style={{ ...styles.msg, background: msg.type === 'error' ? '#fdecea' : '#e8f5e9',
          color: msg.type === 'error' ? '#c62828' : '#2e7d32' }}>
          {msg.text}
        </div>
      )}

      {/* Project Header */}
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: '0 0 8px' }}>{project.title}</h2>
          <p style={{ margin: '0 0 10px', color: '#555' }}>{project.description}</p>
          <div style={styles.tags}>
            {project.skills?.map(s => <span key={s} style={styles.tag}>{s}</span>)}
          </div>
          <p style={{ margin: '8px 0 0' }}>
            Budget: <b>₹{project.budget}</b> &nbsp;|&nbsp;
            Status: <b style={{ color: project.status === 'completed' ? '#27ae60' : project.status === 'disputed' ? '#e74c3c' : '#333' }}>
              {project.status.replace('_', ' ')}
            </b>
          </p>
          {project.client && <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>Client: <b>{project.client.name}</b> ⭐ {project.client.rating || 0}</p>}
          {project.assignedFreelancer && (
            <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>Freelancer: <b>{project.assignedFreelancer.name}</b> ⭐ {project.assignedFreelancer.rating || 0}</p>
          )}
        </div>
        <button style={styles.chatBtn} onClick={() => navigate(`/chat/${id}`)}>💬 Project Chat</button>
      </div>

      {/* Bid Form (freelancer on open project) */}
      {project.status === 'open' && user?.role === 'freelancer' && (
        <section style={styles.section}>
          <h3>Submit Your Bid</h3>
          <form onSubmit={submitBid} style={styles.form}>
            <input style={styles.input} placeholder="Your Price (₹)" type="number" min="1"
              value={bid.price} onChange={e => setBid({ ...bid, price: e.target.value })} required />
            <input style={styles.input} placeholder="Timeline (days)" type="number" min="1"
              value={bid.timeline} onChange={e => setBid({ ...bid, timeline: e.target.value })} required />
            <textarea style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
              placeholder="Write your proposal (min 20 characters)..."
              value={bid.proposal} onChange={e => setBid({ ...bid, proposal: e.target.value })} required />
            <button style={styles.btn} type="submit">Submit Bid</button>
          </form>
        </section>
      )}

      {/* Bids List (client + admin) */}
      {(isClient || user?.role === 'admin') && bids.length > 0 && (
        <section style={styles.section}>
          <h3>Bids ({bids.length})</h3>
          {bids.map(b => (
            <div key={b._id} style={styles.bidCard}>
              <div style={styles.bidHeader}>
                <b>{b.freelancer?.name}</b>
                <span>⭐ {b.freelancer?.rating || 0} ({b.freelancer?.ratingCount || 0} reviews)</span>
                <span>₹{b.price} &nbsp;·&nbsp; {b.timeline} days</span>
                <span style={{ color: b.status === 'accepted' ? '#27ae60' : b.status === 'rejected' ? '#e74c3c' : '#999', fontWeight: 'bold' }}>
                  {b.status}
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', margin: '8px 0', color: '#555' }}>{b.proposal}</p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={styles.smallBtn} onClick={() => navigate(`/portfolio/${b.freelancer?._id}`)}>
                  View Portfolio
                </button>
                {isClient && project.status === 'open' && b.status === 'pending' && (
                  <button style={{ ...styles.smallBtn, background: '#27ae60' }} onClick={() => acceptBid(b._id)}>
                    ✓ Accept Bid
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Milestones */}
      {(isClient || isAssigned) && (project.status === 'in_progress' || project.status === 'completed') && (
        <section style={styles.section}>
          <h3>Milestones</h3>
          {milestones.length === 0 && isClient && <p style={{ color: '#888' }}>No milestones yet. Add one below.</p>}
          {milestones.map(m => (
            <div key={m._id} style={styles.milestoneCard}>
              <div style={styles.bidHeader}>
                <b>{m.title}</b>
                <span style={{ fontWeight: 'bold' }}>₹{m.amount}</span>
                {m.dueDate && <span style={{ fontSize: '0.85rem', color: '#888' }}>Due: {new Date(m.dueDate).toLocaleDateString()}</span>}
                <span style={{
                  color: m.status === 'approved' ? '#27ae60' : m.status === 'funded' ? '#2980b9' :
                    m.status === 'submitted' ? '#f39c12' : '#888',
                  fontWeight: 'bold', textTransform: 'capitalize'
                }}>{m.status}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                {isClient && m.status === 'pending' && (
                  <button style={styles.smallBtn} onClick={() => fundMilestone(m._id)}>💳 Fund Escrow</button>
                )}
                {isAssigned && m.status === 'funded' && (
                  <button style={styles.smallBtn} onClick={() => milestoneAction(m._id, 'submit')}>✅ Mark as Submitted</button>
                )}
                {isClient && m.status === 'submitted' && (
                  <button style={{ ...styles.smallBtn, background: '#27ae60' }}
                    onClick={() => milestoneAction(m._id, 'approve')}>💰 Approve & Release Payment</button>
                )}
              </div>
            </div>
          ))}
          {isClient && project.status === 'in_progress' && (
            <form onSubmit={addMilestone} style={{ ...styles.form, marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #eee' }}>
              <h4 style={{ margin: '0 0 10px' }}>+ Add Milestone</h4>
              <input style={styles.input} placeholder="Milestone Title"
                value={milestone.title} onChange={e => setMilestone({ ...milestone, title: e.target.value })} required />
              <input style={styles.input} placeholder="Amount (₹)" type="number" min="1"
                value={milestone.amount} onChange={e => setMilestone({ ...milestone, amount: e.target.value })} required />
              <input style={styles.input} type="date" placeholder="Due Date"
                value={milestone.dueDate} onChange={e => setMilestone({ ...milestone, dueDate: e.target.value })} />
              <button style={styles.btn} type="submit">Add Milestone</button>
            </form>
          )}
        </section>
      )}

      {/* Raise Dispute */}
      {(isClient || isAssigned) && project.status === 'in_progress' && (
        <section style={styles.section}>
          <h3>Raise Dispute</h3>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: 0 }}>
            Only raise a dispute if there's a genuine issue. Admin will review and resolve it.
          </p>
          <textarea style={{ ...styles.input, minHeight: '80px', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
            placeholder="Describe the issue in detail..."
            value={disputeReason} onChange={e => setDisputeReason(e.target.value)} />
          <button style={{ ...styles.btn, background: '#e74c3c', marginTop: '8px' }} onClick={raiseDispute}>
            🚩 Raise Dispute
          </button>
        </section>
      )}

      {/* Leave Review (only after project completed) */}
      {canReview && (
        <section style={styles.section}>
          <h3>⭐ Leave a Review</h3>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: 0 }}>
            Rate your experience with {isClient ? 'the freelancer' : 'the client'}.
          </p>
          <form onSubmit={submitReview} style={styles.form}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <label>Rating:</label>
              <select style={{ ...styles.input, width: 'auto' }}
                value={review.rating} onChange={e => setReview({ ...review, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ⭐</option>)}
              </select>
            </div>
            <textarea style={{ ...styles.input, minHeight: '70px', resize: 'vertical' }}
              placeholder="Write your review (optional)..."
              value={review.comment} onChange={e => setReview({ ...review, comment: e.target.value })} />
            <button style={{ ...styles.btn, background: '#f39c12' }} type="submit">Submit Review</button>
          </form>
        </section>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: '900px', margin: '32px auto', padding: '0 16px' },
  loading: { padding: '60px', textAlign: 'center', color: '#888', fontSize: '1.1rem' },
  header: { background: '#fff', borderRadius: '8px', padding: '24px', marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', gap: '16px' },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '8px 0' },
  tag: { background: '#f0f0f0', padding: '2px 10px', borderRadius: '12px', fontSize: '0.8rem' },
  chatBtn: { background: '#1a1a2e', color: '#fff', padding: '10px 18px', borderRadius: '6px',
    border: 'none', cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: 'bold' },
  section: { background: '#fff', borderRadius: '8px', padding: '24px', marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  input: { padding: '10px', borderRadius: '4px', border: '1px solid #ddd', fontSize: '0.95rem' },
  btn: { padding: '10px 22px', background: '#e94560', color: '#fff', border: 'none',
    borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', alignSelf: 'flex-start' },
  bidCard: { border: '1px solid #eee', borderRadius: '6px', padding: '14px', marginBottom: '12px' },
  milestoneCard: { border: '1px solid #eee', borderRadius: '6px', padding: '14px', marginBottom: '12px' },
  bidHeader: { display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' },
  smallBtn: { padding: '6px 14px', background: '#1a1a2e', color: '#fff', border: 'none',
    borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
  msg: { padding: '10px 16px', borderRadius: '4px', marginBottom: '16px', fontWeight: '500' }
};
