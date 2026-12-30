import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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

  const categoriaActiva = searchParams.get('categoria') || 'todas';

  useEffect(() => {
    Promise.all([obtenerProductos(), obtenerCategorias()]).then(([prods, cats]) => {
      setProductos(prods);
      setCategorias(cats);
    });
  }, []);

  const filtrados = useMemo(() => {
    const q = texto.trim().toLowerCase();
    const base = productos.filter((p) => {
      if (!p.activo) return false;
      if (categoriaActiva !== 'todas' && p.categoriaId !== categoriaActiva) return false;
      if (!q) return true;
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.colorNombre.toLowerCase().includes(q) ||
        p.tallesDisponibles.some((t) => t.toLowerCase().includes(q))
      );
    });
    return agruparPorModelo(base);
  }, [productos, categoriaActiva, texto]);

  const seleccionarCategoria = (catId) => {
    if (catId === 'todas') setSearchParams({});
    else {
      registrarInteresCategoria(catId, 1);
      setSearchParams({ categoria: catId });
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h1 style={{ fontSize: '1.35rem', margin: '0 0 0.75rem' }}>Catálogo completo</h1>

      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Filtrar por nombre, color o talle..."
        style={{ width: '100%', padding: '0.6rem 0.85rem', borderRadius: 10, border: '1px solid #d1d5db', marginBottom: '0.75rem' }}
      />

      <div style={{ display: 'flex', gap: '0.45rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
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
              background: categoriaActiva === c.id ? '#111827' : '#fff',
              color: categoriaActiva === c.id ? '#fff' : '#111827',
              whiteSpace: 'nowrap',
            }}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.85rem' }}>
        {filtrados.map((prod) => (
          <article
            key={prod.id}
            onClick={() => setProductoModal(prod)}
            style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb', cursor: 'pointer' }}
          >
            <img src={prod.imagen} alt={prod.nombre} style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover' }} />
            <div style={{ padding: '0.65rem' }}>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>{prod.nombre}</strong>
              <small style={{ color: '#6b7280' }}>{prod.colorNombre}</small>
              <div style={{ fontWeight: 700, marginTop: '0.25rem' }}>${prod.precio.toLocaleString('es-AR')}</div>
            </div>
          </article>
        ))}
      </div>

      <ProductoModal
        productoInicial={productoModal}
        productos={productos}
        onCerrar={() => setProductoModal(null)}
        onAgregarAlCarrito={(item) => {
          agregarItemCarrito(item);
          window.dispatchEvent(new Event('carrito-actualizado'));
        }}
      />
    </div>
  );
}