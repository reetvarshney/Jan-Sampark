/** Base URL for API calls; empty uses same-origin (Vite proxy in dev). */
export function apiBase(): string {
  const base = import.meta.env.VITE_API_URL;
  if (typeof base === 'string' && base.length > 0) return base.replace(/\/$/, '');
  return '';
}
