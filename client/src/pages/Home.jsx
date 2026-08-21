import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-badge">VIN Decoder</div>
        <h1>Decode any VIN<br />in seconds</h1>
        <p className="hero-sub">
          Paste a 17-character VIN to instantly retrieve vehicle specs, safety ratings,
          recalls, and more — powered by the NHTSA database.
        </p>
        <div className="hero-actions">
          {user ? (
            <Link to="/search" className="btn-hero">Decode a VIN</Link>
          ) : (
            <>
              <Link to="/signup" className="btn-hero">Get Started Free</Link>
              <Link to="/login" className="btn-hero-outline">Sign In</Link>
            </>
          )}
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
              <path d="M9 14l2 2 4-4"/>
            </svg>
          </div>
          <h3>VIN Decode</h3>
          <p>Enter any 17-character VIN to get year, make, model, engine, transmission, body style, and more.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="M9 12l2 2 4-4"/>
            </svg>
          </div>
          <h3>Safety Ratings</h3>
          <p>Look up NHTSA safety ratings for any year, make, and model — including crash test stars and photos.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <h3>Recalls & Complaints</h3>
          <p>Browse open recalls and consumer complaints for any vehicle directly from the NHTSA database.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
          </div>
          <h3>Search History</h3>
          <p>Your lookups are saved automatically. Add notes, star favorites, and revisit past searches anytime.</p>
        </div>
      </section>

      <section className="how-it-works">
        <h2>How it works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-num">1</div>
            <h4>Paste a VIN</h4>
            <p>Grab the 17-character VIN from any vehicle's dashboard, door jamb, or registration document.</p>
          </div>
          <div className="step">
            <div className="step-num">2</div>
            <h4>Decode instantly</h4>
            <p>We query the official NHTSA database and return full vehicle specs in under a second.</p>
          </div>
          <div className="step">
            <div className="step-num">3</div>
            <h4>Explore deeper</h4>
            <p>Check safety ratings, recalls, complaints, or look up vehicles by year, make, and model.</p>
          </div>
        </div>
      </section>

      <section className="stats-bar">
        <div className="stat-item">
          <div className="stat-num">17</div>
          <div className="stat-label">Characters Decoded</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">60K+</div>
          <div className="stat-label">Makes in NHTSA DB</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">Free</div>
          <div className="stat-label">For Personal Use</div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to decode?</h2>
        <p>Start with 20 free credits. No credit card required.</p>
        <div className="hero-actions">
          {user ? (
            <Link to="/search" className="btn-hero">Go to Search</Link>
          ) : (
            <>
              <Link to="/signup" className="btn-hero">Create Free Account</Link>
              <Link to="/login" className="btn-hero-outline">Sign In</Link>
            </>
          )}
        </div>
      </section>

      <footer className="home-footer">
        <p>Free for personal use. Vehicle data sourced from the NHTSA VPIC API.</p>
      </footer>
    </div>
  );
}
