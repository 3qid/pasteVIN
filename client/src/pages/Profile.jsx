import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [addAmount, setAddAmount] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/credits/history')
      .then((res) => setTransactions(res.data.transactions))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    const amount = parseInt(addAmount, 10);
    if (!amount || amount <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    try {
      const res = await api.post('/credits/add', { amount });
      setMsg(res.data.message);
      setAddAmount('');
      refreshUser();
      const txRes = await api.get('/credits/history');
      setTransactions(txRes.data.transactions);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add credits.');
    }
  };

  return (
    <div className="profile-page">
      <h1>Profile</h1>
      <div className="profile-info">
        <div className="profile-avatar">{user?.username?.[0]?.toUpperCase() || '?'}</div>
        <div>
          <h2>{user?.username || 'User'}</h2>
          <p>{user?.email}</p>
        </div>
        <div className="profile-credits-badge">{user?.credits} credits</div>
      </div>

      <div className="profile-section">
        <h3>Add Credits</h3>
        <form onSubmit={handleAdd} className="add-credits-form">
          <input
            type="number"
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            placeholder="Amount"
            min="1"
          />
          <button type="submit" className="btn-primary">Add</button>
        </form>
        {msg && <div className="alert alert-success">{msg}</div>}
        {error && <div className="alert alert-error">{error}</div>}
      </div>

      <div className="profile-section">
        <h3>Transactions</h3>
        {loading ? (
          <p>Loading...</p>
        ) : transactions.length === 0 ? (
          <p className="text-muted">No transactions yet.</p>
        ) : (
          <div className="tx-list">
            {transactions.map((tx) => (
              <div key={tx.id} className="tx-item">
                <div className="tx-info">
                  <span className={`tx-type ${tx.type}`}>{tx.type === 'credit' ? '+' : '-'}</span>
                  <span className="tx-desc">{tx.description}</span>
                </div>
                <span className="tx-amount">
                  {tx.type === 'credit' ? '+' : '-'}{tx.amount}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
