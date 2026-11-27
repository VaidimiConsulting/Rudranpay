// Centralized API configuration for Development & Production hosting
const envApiUrl = import.meta.env.VITE_API_URL;

let selectedApiUrl = envApiUrl ? envApiUrl.trim() : '';

if (!selectedApiUrl) {
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  // On live domains without VITE_API_URL, default to same-origin /api instead of localhost
  selectedApiUrl = isLocalhost ? 'http://localhost:5000/api' : '/api';
}

// Remove trailing slash if present
export const API_BASE_URL = selectedApiUrl.replace(/\/+$/, '');

// Resolve uploaded asset paths (e.g. uploads/payment-qr.png) against the backend origin
export const resolveAssetUrl = (assetPath) => {
  if (!assetPath || typeof assetPath !== 'string') return null;
  const trimmed = assetPath.trim();
  if (!trimmed || trimmed === '0' || trimmed === 'null' || trimmed === 'undefined') return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const cleanPath = trimmed.replace(/\\/g, '/').replace(/^\/+/, '');
  const baseOrigin = API_BASE_URL.replace(/\/api$/i, '');
  return baseOrigin ? `${baseOrigin}/${cleanPath}` : `/${cleanPath}`;
};
