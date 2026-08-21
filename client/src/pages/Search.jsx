import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CarImage from '../components/CarImage';

export default function Search() {
  const { refreshUser } = useAuth();
  const [vin, setVin] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await api.get(`/search/vin/${vin.toUpperCase()}`);
      setResult(res.data);
      refreshUser();
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Decode a VIN</h1>
        <p>Enter any 17-character Vehicle Identification Number</p>
      </div>
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-input-wrap">
          <input
            type="text"
            value={vin}
            onChange={(e) => setVin(e.target.value.toUpperCase())}
            placeholder="e.g. 1HGCM82633A004352"
            maxLength={17}
            className="search-input"
          />
          <button type="submit" className="btn-search" disabled={loading || vin.length !== 17}>
            {loading ? 'Decoding...' : 'Decode'}
          </button>
        </div>
        <span className="vin-counter">{vin.length}/17</span>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {result && (
        <div className="result-card">
          <div className="result-header">
            <span className="result-vin">{result.vin}</span>
          </div>
          <CarImage make={result.make} model={result.model} year={result.year} />
          <div className="result-grid">
            <div className="result-item">
              <span className="result-label">Make</span>
              <span className="result-value">{result.make || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Model</span>
              <span className="result-value">{result.model || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Year</span>
              <span className="result-value">{result.year || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Trim</span>
              <span className="result-value">{result.trim || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Body</span>
              <span className="result-value">{result.bodyClass || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Engine</span>
              <span className="result-value">{result.engine || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Drive</span>
              <span className="result-value">{result.driveType || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Fuel</span>
              <span className="result-value">{result.fuelType || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Transmission</span>
              <span className="result-value">{result.transmission || '—'}</span>
            </div>
            <div className="result-item">
              <span className="result-label">Country</span>
              <span className="result-value">{result.plantCountry || '—'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
