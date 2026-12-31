import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import FotoPrenda from './FotoPrenda';
import { obtenerHermanosModelo } from '../services/catalogoService';
import { obtenerCantidadEnCarrito } from '../services/carritoWhatsappService';

export default function ProductoModal({ producto, productos = [], onClose, onAgregarCarrito }) {
  const [actual, setActual] = useState(producto);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);
  const [carritoTick, setCarritoTick] = useState(0);

  useEffect(() => {
    setActual(producto);
    setCantidad(1);
    setAgregado(false);
  }, [producto]);

  useEffect(() => {
    const sync = () => setCarritoTick((t) => t + 1);
    window.addEventListener('carrito-actualizado', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('carrito-actualizado', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const hermanos = useMemo(
    () => obtenerHermanosModelo(productos, producto),
    [productos, producto]
  );

  const tallesDisponibles = useMemo(() => {
    const presentes = new Set(hermanos.map((h) => h.talleBase).filter(Boolean));
    const ordenCategoria = actual?.categoriaTalles || producto?.categoriaTalles || [];

    const ordenados = ordenCategoria.filter((t) => presentes.has(t));
    const extras = Array.from(presentes).filter((t) => !ordenCategoria.includes(t));
    return [...ordenados, ...extras];
  }, [hermanos, actual?.categoriaTalles, producto?.categoriaTalles]);

  const variantesDelTalle = useMemo(() => {
    if (!actual) return [];
    const lista = hermanos.filter((h) => h.talleBase === actual.talleBase);
    return lista.length > 0 ? lista : [actual];
  }, [hermanos, actual]);

  const stockDisponible = actual ? Math.max(0, Number(actual.stock) || 0) : 0;

  const yaEnCarrito = useMemo(() => {
    if (!actual) return 0;
    return obtenerCantidadEnCarrito({
      productoId: actual.id,
      prendaId: actual.prendaId ?? actual.modeloId,
      talle: actual.talleBase,
      color: actual.colorNombre,
    });
  }, [actual, carritoTick]);

  const cupoRestante = Math.max(0, stockDisponible - yaEnCarrito);

  useEffect(() => {
    if (!actual) return;
    setCantidad((prev) => {
      if (cupoRestante <= 0) return 0;
      if (prev <= 0) return 1;
      return Math.min(prev, cupoRestante);
    });
  }, [actual?.id, cupoRestante]);

  if (!actual) return null;

  const handleSeleccionarTalle = (talle) => {
    const candidatos = hermanos.filter((h) => h.talleBase === talle);
    if (candidatos.length === 0) return;

    const mismoColorConStock = candidatos.find(
      (c) => c.colorNombre === actual.colorNombre && Number(c.stock) > 0
    );
    const mismoColor = candidatos.find((c) => c.colorNombre === actual.colorNombre);
    const conStock = candidatos.find((c) => Number(c.stock) > 0);

    setActual(mismoColorConStock || mismoColor || conStock || candidatos[0]);
    setCantidad(1);
    setAgregado(false);
  };

  const handleSeleccionarColor = (varianteItem) => {
    setActual(varianteItem);
    setCantidad(1);
    setAgregado(false);
  };

  const handleAgregar = () => {
    if (cupoRestante <= 0 || cantidad <= 0) return;
    const cantAEnviar = Math.min(cantidad, cupoRestante);
    onAgregarCarrito?.(actual, cantAEnviar);
    setAgregado(true);
    setCarritoTick((t) => t + 1);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          x
        </button>

        <h2>{actual.nombre}</h2>

        <div className="modal-body">
          <FotoPrenda
            src={actual.imagen}
            alt={`${actual.nombre} - ${actual.colorNombre}`}
            ratio="4 / 5"
            style={{ maxHeight: 430, borderRadius: 14 }}
          />

          <div className="modal-info">
            <p className="precio">${Number(actual.precio || 0).toLocaleString('es-AR')}</p>
            {actual.descripcion && <p>{actual.descripcion}</p>}

            <div>
              <strong>Color: {actual.colorNombre}</strong>
              <div className="chips">
                {variantesDelTalle.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={Number(v.stock) <= 0}
                    className={v.id === actual.id ? 'chip active' : 'chip'}
                    onClick={() => handleSeleccionarColor(v)}
                  >
                    {v.colorNombre} {Number(v.stock) <= 0 ? '(Sin stock)' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <strong>Talle: {actual.talleBase}</strong>
              <div className="chips">
                {tallesDisponibles.map((talle) => {
                  const stockTalle = hermanos
                    .filter((h) => h.talleBase === talle)
                    .reduce((acc, h) => acc + (Number(h.stock) || 0), 0);

                  return (
                    <button
                      key={talle}
                      type="button"
                      disabled={stockTalle <= 0}
                      className={talle === actual.talleBase ? 'chip active' : 'chip'}
                      onClick={() => handleSeleccionarTalle(talle)}
                    >
                      {talle}
                    </button>
                  );
                })}
              </div>
            </div>

            <p>
              Stock disponible: {stockDisponible}
              {yaEnCarrito > 0 ? ` (${yaEnCarrito} en carrito)` : ''}
            </p>

            <div className="acciones">
              <div className="qty-control">
                <button
                  type="button"
                  disabled={cupoRestante <= 0 || cantidad <= 1}
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                >
                  -
                </button>
                <span>{cupoRestante <= 0 ? 0 : cantidad}</span>
                <button
                  type="button"
                  disabled={cupoRestante <= 0 || cantidad >= cupoRestante}
                  onClick={() => setCantidad((c) => Math.min(cupoRestante, c + 1))}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn-whatsapp"
                disabled={cupoRestante <= 0}
                onClick={handleAgregar}
              >
                {cupoRestante <= 0 ? 'Sin cupo disponible' : 'Anadir al carrito WhatsApp'}
              </button>
            </div>

            {agregado && (
              <div className="modal-feedback" role="status">
                <span>Se actualizo el carrito.</span>
                <div className="modal-feedback-actions">
                  <Link to="/carrito" className="btn-ver-carrito" onClick={onClose}>
                    Ver carrito
                  </Link>
                  <button
                    type="button"
                    className="btn-seguir-comprando"
                    onClick={onClose}
                  >
                    Seguir comprando
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}