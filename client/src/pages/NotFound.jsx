import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="notfound-page">
      <div className="notfound-code">404</div>
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist or has been moved.</p>
      <div className="notfound-actions">
        <Link to={user ? '/search' : '/'} className="btn-hero">
          {user ? 'Back to Search' : 'Go Home'}
        </Link>
        {!user && (
          <Link to="/login" className="btn-hero-outline">Sign In</Link>
        )}
      </div>
    </div>
  );
}
