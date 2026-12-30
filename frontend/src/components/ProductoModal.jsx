import { useEffect, useMemo, useRef, useState } from 'react';
import { obtenerVariantesColor } from '../services/catalogoService';
import { registrarInteresCategoria } from '../services/seccionesService';

export default function ProductoModal({
  productoInicial,
  productos,
  onCerrar,
  onAgregarAlCarrito,
}) {
  const [activo, setActivo] = useState(productoInicial);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [talle, setTalle] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const touchStartX = useRef(null);

  useEffect(() => {
    setActivo(productoInicial);
    setFotoIdx(0);
    setCantidad(1);
    setTalle(productoInicial?.tallesDisponibles?.[0] || '');
    if (productoInicial?.categoriaId) {
      registrarInteresCategoria(productoInicial.categoriaId, 1);
    }
  }, [productoInicial]);

  const variantes = useMemo(
    () => (activo ? obtenerVariantesColor(productos, activo.modeloId) : []),
    [productos, activo]
  );

  if (!activo) return null;

  const galeria =
    Array.isArray(activo.imagenes) && activo.imagenes.length > 0
      ? activo.imagenes
      : [activo.imagen].filter(Boolean);

  const totalFotos = galeria.length;
  const fotoActual = galeria[fotoIdx] || galeria[0] || '';

  const irFoto = (delta) => {
    if (totalFotos <= 1) return;
    setFotoIdx((i) => (i + delta + totalFotos) % totalFotos);
  };

  const cambiarColor = (variante) => {
    setActivo(variante);
    setFotoIdx(0);
    if (!variante.tallesDisponibles.includes(talle)) {
      setTalle(variante.tallesDisponibles[0] || '');
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 40) {
      irFoto(diff < 0 ? 1 : -1);
    }
  };

  const handleAgregar = () => {
    if (!talle) return;
    onAgregarAlCarrito?.({
      productoId: activo.id,
      modeloId: activo.modeloId,
      nombre: activo.nombre,
      color: activo.colorNombre,
      talle,
      precio: activo.precio,
      imagen: fotoActual,
      cantidad,
    });
    onCerrar?.();
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center p-0 p-md-3"
      style={{ background: 'rgba(0,0,0,0.62)', zIndex: 1050 }}
      onClick={onCerrar}
    >
      <div
        className="bg-white w-100 rounded-top-4 rounded-md-4 p-3 p-md-4 overflow-auto"
        style={{ maxWidth: 820, maxHeight: '92vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera limpia */}
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div>
            <span className="badge text-bg-light border text-uppercase mb-1">
              {activo.segmento} · {activo.genero}
            </span>
            <h3 className="h5 fw-bold m-0">{activo.nombre}</h3>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light border rounded-circle flex-shrink-0"
            style={{ width: 36, height: 36 }}
            onClick={onCerrar}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="row g-3 g-md-4">
          {/* Galería con swipe, flechas, contador y miniaturas */}
          <div className="col-12 col-md-6">
            <div
              className="position-relative rounded-3 overflow-hidden bg-light border user-select-none"
              style={{ aspectRatio: '4 / 5', touchAction: 'pan-y' }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <img
                src={fotoActual}
                alt={`${activo.nombre} ${activo.colorNombre}`}
                className="w-100 h-100 object-fit-cover"
              />

              {activo.enOferta && <span className="badge-oferta">OFERTA</span>}

              {totalFotos > 1 && (
                <>
                  <span
                    className="badge text-bg-dark position-absolute bottom-0 end-0 m-2 px-2 py-1"
                    style={{ opacity: 0.85 }}
                  >
                    {fotoIdx + 1} / {totalFotos}
                  </span>

                  <button
                    type="button"
                    className="btn btn-light rounded-circle position-absolute top-50 start-0 translate-middle-y ms-2 shadow"
                    style={{ width: 38, height: 38 }}
                    onClick={() => irFoto(-1)}
                    aria-label="Foto anterior"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="btn btn-light rounded-circle position-absolute top-50 end-0 translate-middle-y me-2 shadow"
                    style={{ width: 38, height: 38 }}
                    onClick={() => irFoto(1)}
                    aria-label="Foto siguiente"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {totalFotos > 1 && (
              <div className="d-flex gap-2 mt-2 overflow-auto pb-1">
                {galeria.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setFotoIdx(idx)}
                    className={`p-0 rounded-2 overflow-hidden border flex-shrink-0 ${
                      idx === fotoIdx ? 'border-dark border-2' : 'border-secondary-subtle opacity-75'
                    }`}
                    style={{ width: 60, height: 74 }}
                    aria-label={`Ver foto ${idx + 1}`}
                  >
                    <img src={url} alt={`Vista ${idx + 1}`} className="w-100 h-100 object-fit-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Datos y selección */}
          <div className="col-12 col-md-6 d-flex flex-column">
            <div className="d-flex align-items-baseline gap-2 mb-2">
              <span className="fs-3 fw-bold">${activo.precio.toLocaleString('es-AR')}</span>
              {activo.precioAnterior && (
                <span className="text-muted text-decoration-line-through">
                  ${activo.precioAnterior.toLocaleString('es-AR')}
                </span>
              )}
            </div>

            <p className="text-secondary small mb-3">{activo.descripcion}</p>

            {/* Colores asociados al mismo modeloId */}
            <div className="mb-3">
              <div className="small mb-2">
                Color: <strong>{activo.colorNombre}</strong>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {variantes.map((v) => {
                  const esActivo = v.id === activo.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => cambiarColor(v)}
                      className={`btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 ${
                        esActivo ? 'btn-dark' : 'btn-outline-secondary'
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="rounded-circle border border-light"
                          style={{ width: 12, height: 12, background: v.colorHex }}
                        />
                      )}
                      {v.colorNombre}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Talles */}
            <div className="mb-3">
              <div className="small mb-2">
                Talle: <strong>{talle || 'Elegí uno'}</strong>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {activo.tallesDisponibles.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTalle(t)}
                    className={`btn btn-sm px-3 fw-semibold ${
                      t === talle ? 'btn-dark' : 'btn-outline-dark'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Cantidad + Añadir al carrito */}
            <div className="d-flex align-items-center gap-2 mt-auto pt-2">
              <div className="input-group" style={{ width: 124 }}>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                >
                  -
                </button>
                <span className="form-control text-center fw-bold">{cantidad}</span>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setCantidad((c) => c + 1)}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!talle}
                onClick={handleAgregar}
                className="btn flex-grow-1 fw-bold py-2"
                style={{ background: 'var(--wa)', color: '#fff' }}
              >
                Añadir al carrito WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}