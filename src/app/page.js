'use client';
import { useState, useEffect } from 'react';

export default function Home() {
  const [remarks, setRemarks] = useState([]);
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/remarks';

  // Fetch remarks
  const fetchRemarks = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setRemarks(data);
    } catch (err) {
      console.error('Error fetching remarks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRemarks();
  }, []);

  // Handlers
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, author: author || 'Anonymous' }),
      });

      if (res.ok) {
        const newRemark = await res.json();
        setRemarks([newRemark, ...remarks]);
        setContent('');
        setAuthor('');
      }
    } catch (err) {
      console.error('Error adding remark:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setRemarks(remarks.filter((r) => r._id !== id));
      }
    } catch (err) {
      console.error('Error deleting remark:', err);
    }
  };

  return (
    <main>
      <h1 className="title">Remarks</h1>

      <div className="form-container">
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="content">Your Remark</label>
            <textarea
              id="content"
              rows="3"
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            ></textarea>
          </div>
          <div className="input-group">
            <label htmlFor="author">Author (Optional)</label>
            <input
              type="text"
              id="author"
              placeholder="Anonymous"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>
          <button type="submit" className="submit-btn">Post Remark</button>
        </form>
      </div>

      <div className="remarks-list">
        {loading ? (
          <p style={{ textAlign: 'center', opacity: 0.5 }}>Loading thoughts...</p>
        ) : remarks.length === 0 ? (
          <p style={{ textAlign: 'center', opacity: 0.5 }}>No remarks yet. Be the first to share!</p>
        ) : (
          remarks.map((remark) => (
            <div key={remark._id} className="remark-card">
              <p className="remark-content">{remark.content}</p>
              <div className="remark-info">
                <span>— {remark.author}</span>
                <span>{new Date(remark.createdAt).toLocaleDateString()}</span>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(remark._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
