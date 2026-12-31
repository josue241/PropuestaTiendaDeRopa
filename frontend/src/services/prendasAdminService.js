import { subirImagenesPrenda } from './uploadService';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

async function parseJson(res, mensajeDefault) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || data?.message || mensajeDefault);
  }
  return data;
}

export async function crearPrendaConVariantes(payload) {
  const res = await fetch(`${API_BASE}/prendas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res, 'No se pudo crear la prenda');
}

export async function actualizarPrendaConVariantes(prendaId, payload) {
  const res = await fetch(`${API_BASE}/prendas/${encodeURIComponent(prendaId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res, 'No se pudo actualizar la prenda');
}

export async function cambiarEstadoPrenda(prendaId, activa) {
  const res = await fetch(`${API_BASE}/prendas/${encodeURIComponent(prendaId)}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activa: Boolean(activa) }),
  });
  return parseJson(res, 'No se pudo cambiar el estado de la prenda');
}

export async function eliminarPrenda(prendaId) {
  const res = await fetch(`${API_BASE}/prendas/${encodeURIComponent(prendaId)}`, {
    method: 'DELETE',
  });
  return parseJson(res, 'No se pudo eliminar la prenda');
}

export async function subirFotoVariante(archivo) {
  const resp = await subirImagenesPrenda([archivo]);
  const primera = Array.isArray(resp?.imagenes) ? resp.imagenes[0] : null;
  return primera?.path || primera?.url || resp?.path || resp?.url || '';
}