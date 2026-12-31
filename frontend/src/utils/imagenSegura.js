export const PLACEHOLDER_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='500' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23efefec'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23666662' font-family='sans-serif' font-size='18'%3ESin foto%3C/text%3E%3C/svg%3E";

export function resolverUrlImagen(url) {
  if (!url || typeof url !== 'string') return PLACEHOLDER_IMG;
  const limpia = url.trim();
  if (!limpia || limpia === 'null' || limpia === 'undefined') return PLACEHOLDER_IMG;
  return limpia;
}

export function manejarErrorImagen(e) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = PLACEHOLDER_IMG;
}