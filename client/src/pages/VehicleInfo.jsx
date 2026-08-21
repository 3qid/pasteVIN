import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import CarImage from '../components/CarImage';

export default function VehicleInfo() {
  const [years, setYears] = useState([]);
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [mfrName, setMfrName] = useState('');

  const [year, setYear] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');

  const [manufacturer, setManufacturer] = useState(null);
  const [safetyVehicles, setSafetyVehicles] = useState(null);
  const [safetyDetails, setSafetyDetails] = useState(null);
  const [recalls, setRecalls] = useState(null);
  const [complaints, setComplaints] = useState(null);

  const [loading, setLoading] = useState('');
  const [error, setError] = useState('');

  const reset = () => {
    setManufacturer(null);
    setSafetyVehicles(null);
    setSafetyDetails(null);
    setRecalls(null);
    setComplaints(null);
    setError('');
  };

  // Load years on mount
  useEffect(() => {
    api.get('/nhtsa/years').then((r) => setYears(r.data.results || []));
  }, []);

  // Load makes when year changes
  useEffect(() => {
    if (!year) { setMakes([]); setModels([]); setMake(''); setModel(''); return; }
    setLoading('makes');
    setMake(''); setModel(''); setModels([]);
    api.get('/nhtsa/makes')
      .then((r) => setMakes(r.data.results || []))
      .catch(() => setError('Failed to load makes.'))
      .finally(() => setLoading(''));
  }, [year]);

  // Load models when make changes
  useEffect(() => {
    if (!year || !make) { setModels([]); setModel(''); return; }
    setLoading('models');
    setModel('');
    api.get(`/nhtsa/models/${year}/${encodeURIComponent(make)}`)
      .then((r) => setModels(r.data.results || []))
      .catch(() => setError('Failed to load models.'))
      .finally(() => setLoading(''));
  }, [year, make]);

  const lookupDisabled = !year || !make || !model;
  const isLoading = (section) => loading === section;

  const fetchManufacturer = async () => {
    if (!mfrName.trim()) return;
    reset();
    setLoading('manufacturer');
    try {
      const { data } = await api.get(`/nhtsa/manufacturer/${encodeURIComponent(mfrName.trim())}`);
      setManufacturer(data.results);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch manufacturer info.');
    } finally { setLoading(''); }
  };

  const fetchSafetyRatings = async () => {
    if (lookupDisabled) return;
    reset();
    setLoading('safety');
    try {
      const { data } = await api.get(`/nhtsa/safety-ratings/${year}/${encodeURIComponent(make)}/${encodeURIComponent(model)}`);
      setSafetyVehicles(data.results);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch safety ratings.');
    } finally { setLoading(''); }
  };

  const fetchSafetyDetails = async (vehicleId) => {
    setLoading('safetyDetail');
    try {
      const { data } = await api.get(`/nhtsa/safety-ratings/vehicle/${vehicleId}`);
      setSafetyDetails(data.results?.[0] || null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch safety details.');
    } finally { setLoading(''); }
  };

  const fetchRecalls = async () => {
    if (lookupDisabled) return;
    reset();
    setLoading('recalls');
    try {
      const { data } = await api.get(`/nhtsa/recalls/${year}/${encodeURIComponent(make)}/${encodeURIComponent(model)}`);
      setRecalls(data.results);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch recalls.');
    } finally { setLoading(''); }
  };

  const fetchComplaints = async () => {
    if (lookupDisabled) return;
    reset();
    setLoading('complaints');
    try {
      const { data } = await api.get(`/nhtsa/complaints/${year}/${encodeURIComponent(make)}/${encodeURIComponent(model)}`);
      setComplaints(data.results);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch complaints.');
    } finally { setLoading(''); }
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Vehicle Info</h1>
        <p>Manufacturer details, safety ratings, recalls & complaints</p>
      </div>

      <div className="vehicle-info-form">
        <div className="form-row">
          <select value={year} onChange={(e) => setYear(e.target.value)} className="select-input">
            <option value="">{isLoading('years') ? 'Loading...' : 'Select Year'}</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>

          <select value={make} onChange={(e) => setMake(e.target.value)} className="select-input" disabled={!year}>
            <option value="">{isLoading('makes') ? 'Loading...' : 'Select Make'}</option>
            {makes.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>

          <select value={model} onChange={(e) => setModel(e.target.value)} className="select-input" disabled={!make}>
            <option value="">{isLoading('models') ? 'Loading...' : 'Select Model'}</option>
            {models.map((m) => <option key={m.ModelId} value={m.ModelName}>{m.ModelName}</option>)}
          </select>
        </div>

        <div className="action-row">
          <button onClick={fetchSafetyRatings} disabled={lookupDisabled || isLoading('safety')} className="btn-action">
            {isLoading('safety') ? 'Loading...' : 'Safety Ratings'}
          </button>
          <button onClick={fetchRecalls} disabled={lookupDisabled || isLoading('recalls')} className="btn-action">
            {isLoading('recalls') ? 'Loading...' : 'Recalls'}
          </button>
          <button onClick={fetchComplaints} disabled={lookupDisabled || isLoading('complaints')} className="btn-action">
            {isLoading('complaints') ? 'Loading...' : 'Complaints'}
          </button>
        </div>

        <div className="divider"><span>or</span></div>

        <div className="form-row">
          <input
            type="text"
            value={mfrName}
            onChange={(e) => setMfrName(e.target.value)}
            placeholder="Manufacturer name (e.g. Toyota Motor Manufacturing)"
            className="input-sm input-full"
          />
          <button onClick={fetchManufacturer} disabled={!mfrName.trim() || isLoading('manufacturer')} className="btn-action btn-action-fixed">
            {isLoading('manufacturer') ? 'Loading...' : 'Manufacturer Info'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {year && make && model && (
        <div className="result-card" style={{ marginBottom: 20 }}>
          <CarImage make={make} model={model} year={year} />
        </div>
      )}

      {/* Safety Ratings List */}
      {safetyVehicles && (
        <div className="result-card">
          <div className="result-header"><span className="result-label">Safety Ratings — {year} {make} {model}</span></div>
          {safetyVehicles.length === 0 ? (
            <p className="text-muted">No safety ratings found.</p>
          ) : (
            <div className="nhtsa-list">
              {safetyVehicles.map((v) => (
                <button
                  key={v.VehicleId}
                  className="nhtsa-list-item"
                  onClick={() => fetchSafetyDetails(v.VehicleId)}
                  disabled={isLoading('safetyDetail')}
                >
                  <span>{v.Description || v.VehicleDescription || `Vehicle ID: ${v.VehicleId}`}</span>
                  <span className="nhtsa-arrow">&rarr;</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Safety Details */}
      {safetyDetails && (
        <div className="result-card">
          <div className="result-header"><span className="result-label">Star Ratings</span></div>
          <div className="result-grid">
            {[
              ['Overall', safetyDetails.OverallRating],
              ['Front Driver', safetyDetails.FrontCrashDriverRating],
              ['Front Passenger', safetyDetails.FrontCrashPassengerRating],
              ['Rear Seat', safetyDetails.RearSeatRating],
              ['Rollover', safetyDetails.RolloverRating],
              ['Side Crash Driver', safetyDetails.SideCrashDriverRating],
              ['Side Crash Passenger', safetyDetails.SideCrashPassengerRating],
            ].map(([label, val]) => (
              <div key={label} className="result-item">
                <span className="result-label">{label}</span>
                <span className="result-value">{val && val !== 'Not Rated' ? `${val} ★` : '—'}</span>
              </div>
            ))}
          </div>
          {safetyDetails.VehiclePicture && (
            <div className="safety-img-wrap">
              <img src={safetyDetails.VehiclePicture} alt="Vehicle" className="safety-img" />
            </div>
          )}
        </div>
      )}

      {/* Recalls */}
      {recalls && (
        <div className="result-card">
          <div className="result-header"><span className="result-label">Safety Recalls — {recalls.length} found</span></div>
          {recalls.length === 0 ? (
            <p className="text-muted">No recalls found for this vehicle.</p>
          ) : (
            <div className="nhtsa-list">
              {recalls.map((r, i) => (
                <div key={i} className="recall-item">
                  <div className="recall-title">{r.component || 'N/A'}</div>
                  <div className="recall-desc">{r.summary || r.consequence || 'No description available.'}</div>
                  <div className="recall-meta">
                    <span className="recall-campaign">Campaign: {r.NHTSACampaignNumber || 'N/A'}</span>
                    {r.remedy && <span className="recall-remedy">Remedy: {r.remedy}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Complaints */}
      {complaints && (
        <div className="result-card">
          <div className="result-header"><span className="result-label">Consumer Complaints — {complaints.length} found</span></div>
          {complaints.length === 0 ? (
            <p className="text-muted">No complaints found for this vehicle.</p>
          ) : (
            <div className="nhtsa-list">
              {complaints.map((c, i) => (
                <div key={i} className="complaint-item">
                  <div className="recall-title">{c.components || c.Component || 'N/A'}</div>
                  <div className="recall-desc">{c.summary || c.Summary || 'No description available.'}</div>
                  {c.consequence && <div className="recall-meta"><span>Consequence: {c.consequence}</span></div>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manufacturer */}
      {manufacturer && (
        <div className="result-card">
          <div className="result-header"><span className="result-label">Manufacturer Details</span></div>
          {manufacturer.length === 0 ? (
            <p className="text-muted">No manufacturer found.</p>
          ) : (
            <div className="nhtsa-list">
              {manufacturer.map((m, i) => (
                <div key={i} className="complaint-item">
                  <div className="recall-title">{m.Name || 'N/A'}</div>
                  <div className="result-grid">
                    {m.Country && <div className="result-item"><span className="result-label">Country</span><span className="result-value">{m.Country}</span></div>}
                    {m.City && <div className="result-item"><span className="result-label">City</span><span className="result-value">{m.City}</span></div>}
                    {m.State && <div className="result-item"><span className="result-label">State</span><span className="result-value">{m.State}</span></div>}
                    {m.CompanyType && <div className="result-item"><span className="result-label">Type</span><span className="result-value">{m.CompanyType}</span></div>}
                    {m.LastModifiedDate && <div className="result-item"><span className="result-label">Updated</span><span className="result-value">{m.LastModifiedDate}</span></div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
