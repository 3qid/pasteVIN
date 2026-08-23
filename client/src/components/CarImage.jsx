import { useState, useEffect, useRef } from 'react';

export default function CarImage({ make, model, year }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [key, setKey] = useState(0);
  const imgRef = useRef(null);

  useEffect(() => {
    setLoaded(false);
    setError(false);
    setKey((k) => k + 1);
  }, [make, model, year]);

  useEffect(() => {
    if (!make || loaded || error) return undefined;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += 250;
      const el = imgRef.current;
      if (!el || el.dataset.ciLoaded === 'error' || (!el.src && elapsed >= 8000)) {
        setError(true);
        clearInterval(timer);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [make, key, loaded, error]);

  if (!make) return null;

  const alt = `${year || ''} ${make || ''} ${model || ''}`.trim();

  return (
    <div className="car-image-wrap">
      {!loaded && !error && <div className="car-image-skeleton" />}
      {error ? (
        <div className="car-image-fallback">
          <svg viewBox="0 0 80 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="car-image-fallback-icon">
            <rect x="4" y="12" width="72" height="24" rx="6" fill="var(--border)" />
            <path d="M16 12 L24 4 L56 4 L64 12" stroke="var(--border)" strokeWidth="2" fill="none" />
            <circle cx="22" cy="38" r="5" fill="var(--text-secondary)" opacity="0.3" />
            <circle cx="58" cy="38" r="5" fill="var(--text-secondary)" opacity="0.3" />
          </svg>
          <span>Image not available</span>
        </div>
      ) : (
        <img
          key={key}
          data-ci-make={make}
          data-ci-model={model || undefined}
          data-ci-year={year || undefined}
          data-ci-view="front34"
          data-ci-width="800"
          alt={alt}
          className={`car-image ${loaded ? 'car-image-loaded' : ''}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}
    </div>
  );
}
