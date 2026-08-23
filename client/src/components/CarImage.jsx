import { useState, useEffect } from 'react';

const CI_API_KEY = 'ci_8cbe9e306a946dbf8fd299ab1d6484dd8ea7aa91d0e7f8db9fe750dc';
const SIGNED_URLS_ENDPOINT = 'https://carimagesapi.com/api/v1/signed-urls';

export default function CarImage({ make, model, year }) {
  const [src, setSrc] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!make) return undefined;
    let cancelled = false;
    setSrc('');
    setLoaded(false);
    setError(false);

    async function loadImage() {
      try {
        const res = await fetch(`${SIGNED_URLS_ENDPOINT}?api_key=${encodeURIComponent(CI_API_KEY)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            images: [
              {
                make,
                model: model || '',
                year: year ? String(year) : '',
                view: 'front34',
                width: '800',
                type: 'car',
              },
            ],
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const url = data.urls && data.urls[0];
        if (!url) throw new Error('No image URL returned');
        if (!cancelled) setSrc(url);
      } catch {
        if (!cancelled) setError(true);
      }
    }

    loadImage();
    return () => {
      cancelled = true;
    };
  }, [make, model, year]);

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
          src={src}
          alt={alt}
          className={`car-image ${loaded ? 'car-image-loaded' : ''}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}
    </div>
  );
}
