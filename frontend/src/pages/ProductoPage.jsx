import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  obtenerProductos,
  obtenerVariantesColor,
} from '../services/catalogoService';
import { registrarInteresCategoria } from '../services/seccionesService';
import { agregarItemCarrito } from '../services/carritoWhatsappService';

export default function ProductoPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [talle, setTalle] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [agregadoOk, setAgregadoOk] = useState(false);

  useEffect(() => {
    obtenerProductos().then(setProductos);
  }, []);

  const producto = useMemo(
    () => productos.find((p) => p.id === id) || productos[0] || null,
    [productos, id]
  );

  useEffect(() => {
    if (!producto) return;
    setFotoIdx(0);
    setCantidad(1);
    setAgregadoOk(false);
    setTalle(producto.tallesDisponibles?.[0] || '');
    if (producto.categoriaId) {
      registrarInteresCategoria(producto.categoriaId, 2);
    }
  }, [producto]);

  const variantes = useMemo(
    () => (producto ? obtenerVariantesColor(productos, producto.modeloId) : []),
    [productos, producto]
  );

  if (!productos.length) {
    return <p className="page-shell">Cargando prenda...</p>;
  }

  if (!producto) {
    return (
      <div className="page-shell">
        <p>No encontramos ese producto.</p>
        <Link to="/catalogo" className="btn btn-dark">Volver al catálogo</Link>
      </div>
    );
  }

  const galeria =
    Array.isArray(producto.imagenes) && producto.imagenes.length > 0
      ? producto.imagenes
      : [producto.imagen].filter(Boolean);
  const fotoActual = galeria[fotoIdx] || galeria[0] || '';

  const handleAgregar = (irAlCarrito = false) => {
    if (!talle) return;
    agregarItemCarrito({
      productoId: producto.id,
      modeloId: producto.modeloId,
      nombre: producto.nombre,
      color: producto.colorNombre,
      talle,
      precio: producto.precio,
      imagen: fotoActual,
      cantidad,
    });
    window.dispatchEvent(new Event('carrito-actualizado'));
    setAgregadoOk(true);
    if (irAlCarrito) navigate('/carrito');
  };

  return (
    <div className="page-shell">
      <div className="mb-3">
        <Link to="/catalogo" className="text-decoration-none text-secondary small">
          ← Volver al catálogo
        </Link>
      </div>

      <div className="row g-4 bg-white p-3 p-md-4 rounded-4 border shadow-sm">
        {/* Galería estilo ML */}
        <div className="col-12 col-md-7">
          <div className="d-flex flex-column-reverse flex-md-row gap-2">
            {galeria.length > 1 && (
              <div className="d-flex flex-row flex-md-column gap-2 overflow-auto">
                {galeria.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => setFotoIdx(idx)}
                    className={`p-0 rounded-2 overflow-hidden border flex-shrink-0 ${
                      idx === fotoIdx ? 'border-dark border-2' : 'border-secondary-subtle'
                    }`}
                    style={{ width: 64, height: 78 }}
                  >
                    <img src={url} alt={`Foto ${idx + 1}`} className="w-100 h-100 object-fit-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="position-relative flex-grow-1 rounded-3 overflow-hidden bg-light border" style={{ aspectRatio: '4 / 5' }}>
              <img src={fotoActual} alt={producto.nombre} className="w-100 h-100 object-fit-cover" />
              {producto.enOferta && <span className="badge-oferta">OFERTA</span>}
            </div>
          </div>
        </div>

        {/* Detalle y compra */}
        <div className="col-12 col-md-5 d-flex flex-column">
          <span className="text-uppercase small text-muted fw-semibold">
            {producto.segmento} · {producto.genero}
          </span>
          <h1 className="h3 fw-bold mt-1 mb-2">{producto.nombre}</h1>

          <div className="d-flex align-items-baseline gap-2 mb-3">
            <span className="fs-2 fw-bold">${producto.precio.toLocaleString('es-AR')}</span>
            {producto.precioAnterior && (
              <span className="text-muted text-decoration-line-through">
                ${producto.precioAnterior.toLocaleString('es-AR')}
              </span>
            )}
          </div>

          <p className="text-secondary mb-4">{producto.descripcion}</p>

          <div className="mb-3">
            <div className="small mb-2">
              Color: <strong>{producto.colorNombre}</strong>
            </div>
            <div className="d-flex flex-wrap gap-2">
              {variantes.map((v) => (
                <Link
                  key={v.id}
                  to={`/producto/${v.id}`}
                  className={`btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 ${
                    v.id === producto.id ? 'btn-dark' : 'btn-outline-secondary'
                  }`}
                >
                  {v.colorHex && (
                    <span
                      className="rounded-circle border border-light"
                      style={{ width: 12, height: 12, background: v.colorHex }}
                    />
                  )}
                  {v.colorNombre}
                </Link>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <div className="small mb-2">
              Talle: <strong>{talle || 'Elegí uno'}</strong>
            </div>
            <div className="d-flex flex-wrap gap-2">
              {producto.tallesDisponibles.map((t) => (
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

          <div className="d-flex align-items-center gap-2 mb-3">
            <div className="input-group" style={{ width: 126 }}>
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
              onClick={() => handleAgregar(false)}
              className="btn flex-grow-1 fw-bold py-2"
              style={{ background: 'var(--wa)', color: '#fff' }}
            >
              Añadir al carrito
            </button>
          </div>

          <button
            type="button"
            disabled={!talle}
            onClick={() => handleAgregar(true)}
            className="btn btn-dark fw-semibold py-2"
          >
            Ir a pedir por WhatsApp
          </button>

          {agregadoOk && (
            <div className="alert alert-success py-2 px-3 mt-3 mb-0 small">
              Listo, se sumó al pedido de WhatsApp.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}