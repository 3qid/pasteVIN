import { useState, useEffect } from 'react';
import api from '../api/axios';

function getPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [];
  pages.push(1);
  if (current > 3) pages.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    fetchHistory(page);
  }, [page]);

  const fetchHistory = async (pageNum) => {
    setLoading(true);
    try {
      const res = await api.get(`/history?page=${pageNum}&limit=10`);
      setHistory(res.data.history);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (id) => {
    try {
      const res = await api.put(`/history/${id}/favorite`);
      setHistory((prev) =>
        prev.map((h) => (h.id === id ? { ...h, isFavorite: res.data.history.isFavorite } : h))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const deleteItem = async (id) => {
    try {
      await api.delete(`/history/${id}`);
      setHistory((prev) => prev.filter((h) => h.id !== id));
      if (pagination && history.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else if (pagination) {
        setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="page-center"><div className="spinner" /></div>;
  if (error) return <div className="page-center"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="history-page">
      <h1>Search History</h1>
      {history.length === 0 ? (
        <div className="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.35, marginBottom: 12 }}>
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <p>No searches yet.</p>
          <a href="/search" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none', marginTop: '12px', width: 'auto', padding: '10px 24px' }}>
            Decode your first VIN
          </a>
        </div>
      ) : (
        <>
          <div className="history-list">
            {history.map((item) => (
              <div key={item.id} className="history-card">
                <div className="history-card-top">
                  <span className="history-vin">{item.vinSearched}</span>
                  <div className="history-actions">
                    <button
                      className={`btn-icon ${item.isFavorite ? 'active' : ''}`}
                      onClick={() => toggleFavorite(item.id)}
                      title="Favorite"
                    >
                      {item.isFavorite ? '★' : '☆'}
                    </button>
                    <button className="btn-icon danger" onClick={() => deleteItem(item.id)} title="Delete">
                      ×
                    </button>
                  </div>
                </div>
                {item.vehicle && (
                  <div className="history-vehicle">
                    {item.vehicle.year} {item.vehicle.make} {item.vehicle.model}
                    {item.vehicle.trim ? ` ${item.vehicle.trim}` : ''}
                  </div>
                )}
                {item.userNote && <div className="history-note">{item.userNote}</div>}
                <div className="history-date">
                  {new Date(item.createdAt).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric',
                  })}
                </div>
              </div>
            ))}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              {getPages(page, pagination.totalPages).map((p, i) =>
                p === '...' ? (
                  <span key={`e-${i}`} className="pagination-info">...</span>
                ) : (
                  <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
                )
              )}
              <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
