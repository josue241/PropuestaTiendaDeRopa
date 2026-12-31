import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FotoPrenda from '../components/FotoPrenda';
import ProductoModal from '../components/ProductoModal';
import { agruparPorModelo, obtenerCategorias, obtenerProductos } from '../services/catalogoService';
import { registrarInteresCategoria } from '../services/seccionesService';
import { agregarItemCarrito } from '../services/carritoWhatsappService';

export default function CatalogoPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [texto, setTexto] = useState('');
  const [productoModal, setProductoModal] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const categoriaActiva = searchParams.get('categoria') || 'todas';

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');

    Promise.all([obtenerProductos(), obtenerCategorias()])
      .then(([prods, cats]) => {
        if (!activo) return;
        setProductos(prods);
        setCategorias(cats);
      })
      .catch((err) => {
        if (!activo) return;
        setError(err?.message || 'No se pudo cargar el catalogo');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const filtrados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    const base = productos.filter((p) => {
      if (!p.activo) return false;
      if (categoriaActiva !== 'todas' && String(p.categoriaId) !== String(categoriaActiva)) {
        return false;
      }
      if (!q) return true;

      const talleMatch = (p.talleBase || '').toLowerCase().includes(q);
      const tallesCatMatch = Array.isArray(p.categoriaTalles)
        ? p.categoriaTalles.some((t) => String(t).toLowerCase().includes(q))
        : false;

      return (
        (p.nombre || '').toLowerCase().includes(q) ||
        (p.colorNombre || '').toLowerCase().includes(q) ||
        talleMatch ||
        tallesCatMatch
      );
    });

    return agruparPorModelo(base);
  }, [productos, categoriaActiva, texto]);

  const seleccionarCategoria = (catId) => {
    if (catId === 'todas') {
      setSearchParams({});
    } else {
      registrarInteresCategoria(catId, 1);
      setSearchParams({ categoria: catId });
    }
  };

  const handleAgregarCarrito = (item, cantidad = 1) => {
    agregarItemCarrito(item, cantidad);
    window.dispatchEvent(new Event('carrito-actualizado'));
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h1 style={{ fontSize: '1.35rem', margin: '0 0 0.75rem' }}>Catalogo completo</h1>

      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Filtrar por nombre, color o talle..."
        style={{
          width: '100%',
          padding: '0.6rem 0.85rem',
          borderRadius: 10,
          border: '1px solid #d1d5db',
          marginBottom: '0.75rem',
        }}
      />

      <div
        style={{
          display: 'flex',
          gap: '0.45rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
          marginBottom: '1rem',
        }}
      >
        <button
          type="button"
          onClick={() => seleccionarCategoria('todas')}
          style={{
            padding: '0.4rem 0.8rem',
            borderRadius: 999,
            border: '1px solid #111827',
            background: categoriaActiva === 'todas' ? '#111827' : '#fff',
            color: categoriaActiva === 'todas' ? '#fff' : '#111827',
            whiteSpace: 'nowrap',
          }}
        >
          Todas
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => seleccionarCategoria(c.id)}
            style={{
              padding: '0.4rem 0.8rem',
              borderRadius: 999,
              border: '1px solid #111827',
              background: categoriaActiva === String(c.id) ? '#111827' : '#fff',
              color: categoriaActiva === String(c.id) ? '#fff' : '#111827',
              whiteSpace: 'nowrap',
            }}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {cargando && <p style={{ padding: '1rem 0' }}>Cargando prendas...</p>}
      {!cargando && error && <p style={{ color: '#b91c1c', padding: '1rem 0' }}>{error}</p>}
      {!cargando && !error && filtrados.length === 0 && (
        <p style={{ color: '#6b7280', padding: '1rem 0' }}>No hay prendas que coincidan.</p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
          gap: '0.85rem',
        }}
      >
        {filtrados.map((prod) => (
          <article
            key={prod.id}
            onClick={() => setProductoModal(prod)}
            style={{
              background: '#fff',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid #e5e7eb',
              cursor: 'pointer',
            }}
          >
            <FotoPrenda src={prod.imagen} alt={prod.nombre} ratio="4 / 5" />
            <div style={{ padding: '0.65rem' }}>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>{prod.nombre}</strong>
              <small style={{ color: '#6b7280' }}>{prod.colorNombre}</small>
              <div style={{ fontWeight: 700, marginTop: '0.25rem' }}>
                ${Number(prod.precio || 0).toLocaleString('es-AR')}
              </div>
            </div>
          </article>
        ))}
      </div>

      <ProductoModal
        producto={productoModal}
        productos={productos}
        onClose={() => setProductoModal(null)}
        onAgregarCarrito={handleAgregarCarrito}
      />
    </div>
  );
}