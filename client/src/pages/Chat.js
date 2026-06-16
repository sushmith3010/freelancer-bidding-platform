import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

let socket;
const IMAGE_EXTS = /\.(jpg|jpeg|png|gif|webp)$/i;

export default function Chat() {
  const { room } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    socket = io('http://localhost:5000', { auth: { token: localStorage.getItem('token') } });
    socket.emit('joinRoom', room);
    socket.on('receiveMessage', (msg) => setMessages(prev => [...prev, msg]));

    api.get(`/chat/${room}`)
      .then(r => setMessages(r.data))
      .catch(() => setError('Failed to load chat history'));

    return () => socket.disconnect();
  }, [room]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!text.trim()) return;
    socket.emit('sendMessage', { room, senderId: user._id, text });
    setText('');
  };

  const uploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/chat/upload', formData);
      socket.emit('sendMessage', { room, senderId: user._id, text: '', fileUrl: data.fileUrl });
    } catch {
      setError('File upload failed. Max 10MB. Allowed: images, pdf, doc, zip');
    }
    setUploading(false);
    e.target.value = '';
  };

  const renderAttachment = (fileUrl, isMine) => {
    const fullUrl = `http://localhost:5000${fileUrl}`;
    if (IMAGE_EXTS.test(fileUrl)) {
      return (
        <a href={fullUrl} target="_blank" rel="noreferrer">
          <img src={fullUrl} alt="attachment" style={styles.imgPreview} />
        </a>
      );
    }
    return (
      <a href={fullUrl} target="_blank" rel="noreferrer"
        style={{ color: isMine ? '#fff' : '#1a1a2e', fontSize: '0.85rem' }}>
        📎 Download Attachment
      </a>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}><h3 style={{ margin: 0 }}>💬 Project Chat Room</h3></div>
      {error && <div style={styles.error}>{error}</div>}
      <div style={styles.messages}>
        {messages.map((m, i) => {
          const isMine = m.sender?._id === user._id || m.sender === user._id;
          return (
            <div key={i} style={{ ...styles.msgRow, justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
              <div style={{ ...styles.bubble, background: isMine ? '#e94560' : '#f0f0f0', color: isMine ? '#fff' : '#333' }}>
                {!isMine && <small style={styles.senderName}>{m.sender?.name}</small>}
                {m.text && <p style={{ margin: 0 }}>{m.text}</p>}
                {m.fileUrl && renderAttachment(m.fileUrl, isMine)}
                <small style={{ ...styles.time, color: isMine ? 'rgba(255,255,255,0.7)' : '#aaa' }}>
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </small>
              </div>
            </div>
          );
        })}
        {messages.length === 0 && <p style={{ textAlign: 'center', color: '#aaa' }}>No messages yet. Start the conversation!</p>}
        <div ref={bottomRef} />
      </div>
      <div style={styles.inputArea}>
        <input style={styles.input} placeholder="Type a message..." value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()} />
        <label style={styles.fileBtn} title="Attach file">
          {uploading ? '⏳' : '📎'}
          <input type="file" style={{ display: 'none' }} onChange={uploadFile}
            accept="image/*,.pdf,.doc,.docx,.zip" />
        </label>
        <button style={styles.sendBtn} onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '800px', margin: '32px auto', padding: '0 16px', display: 'flex',
    flexDirection: 'column', height: 'calc(100vh - 120px)' },
  header: { background: '#1a1a2e', color: '#fff', padding: '14px 20px', borderRadius: '8px 8px 0 0' },
  error: { background: '#fdecea', color: '#c62828', padding: '8px 16px', fontSize: '0.9rem' },
  messages: { flex: 1, background: '#f9f9f9', padding: '16px', overflowY: 'auto',
    display: 'flex', flexDirection: 'column', gap: '8px' },
  msgRow: { display: 'flex' },
  bubble: { maxWidth: '65%', padding: '10px 14px', borderRadius: '12px', wordBreak: 'break-word' },
  senderName: { display: 'block', fontWeight: 'bold', marginBottom: '4px', fontSize: '0.8rem' },
  imgPreview: { maxWidth: '200px', maxHeight: '180px', borderRadius: '6px', display: 'block', marginTop: '4px' },
  time: { display: 'block', fontSize: '0.72rem', marginTop: '4px', textAlign: 'right' },
  inputArea: { display: 'flex', gap: '8px', padding: '12px', background: '#fff',
    borderRadius: '0 0 8px 8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  input: { flex: 1, padding: '10px', border: '1px solid #ddd', borderRadius: '4px' },
  fileBtn: { padding: '8px 12px', background: '#f0f0f0', borderRadius: '4px', cursor: 'pointer',
    fontSize: '1.2rem', display: 'flex', alignItems: 'center' },
  sendBtn: { padding: '8px 20px', background: '#e94560', color: '#fff', border: 'none',
    borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }
};
