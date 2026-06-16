import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function PostProject() {
  const [form, setForm] = useState({ title: '', description: '', skills: '', budget: '', deadline: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean), budget: Number(form.budget) };
      const { data } = await api.post('/projects', payload);
      setMsg({ text: `✅ Project posted! ${data.notifiedFreelancers} freelancers notified via email.`, type: 'success' });
      setTimeout(() => navigate(`/project/${data.project._id}`), 2000);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Error posting project', type: 'error' });
    } finally { setLoading(false); }
  };

  return (
    <div className="page-narrow">
      <div style={s.topBar}>
        <h2 style={s.pageTitle}>Post a New Project</h2>
        <p style={s.pageSub}>Fill in the details below to attract the best freelancers.</p>
      </div>

      <div className="section-card">
        {msg.text && <div className={`toast toast-${msg.type}`}>{msg.text}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Project Title</label>
            <input placeholder="e.g. Build a React E-commerce Website"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea placeholder="Describe the project scope, deliverables, and any specific requirements..."
              style={{ minHeight: '120px' }}
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="field">
            <label>Required Skills</label>
            <input placeholder="e.g. React, Node.js, MongoDB (comma separated)"
              value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} required />
            <small style={s.hint}>Matched freelancers will be notified automatically via email.</small>
          </div>
          <div style={s.row2}>
            <div className="field" style={{ flex: 1 }}>
              <label>Budget (₹)</label>
              <input type="number" min="1" placeholder="e.g. 50000"
                value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Deadline</label>
              <input type="date" value={form.deadline}
                onChange={e => setForm({ ...form, deadline: e.target.value })} required
                min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}
            style={{ fontSize: '1rem', padding: '13px', marginTop: '8px' }}>
            {loading ? 'Posting...' : '🚀 Post Project'}
          </button>
        </form>
      </div>
    </div>
  );
}

const s = {
  topBar: { marginBottom: '24px' },
  pageTitle: { fontSize: '1.7rem', fontWeight: '800', color: '#1a1a2e', marginBottom: '6px' },
  pageSub: { color: '#6b7280', fontSize: '0.95rem' },
  row2: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  hint: { color: '#9ca3af', fontSize: '0.8rem', marginTop: '4px', display: 'block' },
};
