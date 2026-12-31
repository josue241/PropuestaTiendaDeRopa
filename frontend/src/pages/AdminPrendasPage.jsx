import { useEffect, useMemo, useState } from 'react';
import FotoPrenda from '../components/FotoPrenda';
import { obtenerCategorias, obtenerProductos } from '../services/catalogoService';
import {
  actualizarPrendaConVariantes,
  cambiarEstadoPrenda,
  crearPrendaConVariantes,
  eliminarPrenda,
  subirFotoVariante,
} from '../services/prendasAdminService';

const VARIANTE_VACIA = () => ({
  id: null,
  colorNombre: '',
  colorHex: '#111827',
  talleBase: 'M',
  stock: 1,
  precio: '',
  imagen: '',
  subiendoFoto: false,
});

const FORM_VACIO = {
  id: null,
  codigo: '',
  nombre: '',
  categoriaId: '',
  descripcion: '',
  precioBase: '',
  enOferta: false,
  deTemporada: true,
  activa: true,
  variantes: [VARIANTE_VACIA()],
};

function agruparPrendasParaAdmin(filas = []) {
  const mapa = new Map();

  for (const fila of filas) {
    const clave = String(fila.prendaId ?? fila.modeloId ?? fila.id);
    if (!mapa.has(clave)) {
      mapa.set(clave, {
        id: fila.prendaId ?? fila.modeloId ?? fila.id,
        codigo: fila.codigo || '',
        nombre: fila.nombre || 'Prenda',
        categoriaId: String(fila.categoriaId ?? ''),
        descripcion: fila.descripcion || '',
        precioBase: Number(fila.precio) || 0,
        enOferta: Boolean(fila.enOferta),
        deTemporada: Boolean(fila.deTemporada),
        activa: fila.activo ?? true,
        imagenPortada: fila.imagen || '',
        variantes: [],
      });
    }

    const grupo = mapa.get(clave);
    grupo.variantes.push({
      id: fila.varianteId ?? fila.id,
      colorNombre: fila.colorNombre || 'Unico',
      colorHex: fila.colorHex || '#111827',
      talleBase: fila.talleBase || 'Unico',
      stock: Number(fila.stock) || 0,
      precio: Number(fila.precio) || 0,
      imagen: fila.imagen || '',
    });
  }

  return Array.from(mapa.values());
}

export default function AdminPrendasPage() {
  const [filas, setFilas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [form, setForm] = useState(FORM_VACIO);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    setCargando(true);
    setError('');
    try {
      const [prods, cats] = await Promise.all([obtenerProductos(), obtenerCategorias()]);
      setFilas(Array.isArray(prods) ? prods : []);
      setCategorias(Array.isArray(cats) ? cats : []);
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar las prendas');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const prendas = useMemo(() => agruparPrendasParaAdmin(filas), [filas]);

  const prendasFiltradas = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    if (!q) return prendas;
    return prendas.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.variantes.some(
          (v) =>
            v.colorNombre.toLowerCase().includes(q) ||
            v.talleBase.toLowerCase().includes(q)
        )
    );
  }, [prendas, filtro]);

  const iniciarNueva = () => {
    setForm({
      ...FORM_VACIO,
      categoriaId: categorias[0]?.id ? String(categorias[0].id) : '',
      variantes: [VARIANTE_VACIA()],
    });
    setMensaje('');
    setError('');
  };

  const iniciarEdicion = (prenda) => {
    setForm({
      id: prenda.id,
      codigo: prenda.codigo,
      nombre: prenda.nombre,
      categoriaId: prenda.categoriaId || (categorias[0]?.id ? String(categorias[0].id) : ''),
      descripcion: prenda.descripcion,
      precioBase: prenda.precioBase || '',
      enOferta: prenda.enOferta,
      deTemporada: prenda.deTemporada,
      activa: prenda.activa,
      variantes:
        prenda.variantes.length > 0
          ? prenda.variantes.map((v) => ({ ...v, subiendoFoto: false }))
          : [VARIANTE_VACIA()],
    });
    setMensaje('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const actualizarVariante = (idx, campo, valor) => {
    setForm((prev) => ({
      ...prev,
      variantes: prev.variantes.map((v, i) => (i === idx ? { ...v, [campo]: valor } : v)),
    }));
  };

  const agregarVariante = () => {
    const ultima = form.variantes[form.variantes.length - 1];
    setForm((prev) => ({
      ...prev,
      variantes: [
        ...prev.variantes,
        {
          ...VARIANTE_VACIA(),
          colorNombre: ultima?.colorNombre || '',
          colorHex: ultima?.colorHex || '#111827',
          precio: ultima?.precio || prev.precioBase || '',
          imagen: ultima?.imagen || '',
        },
      ],
    }));
  };

  const quitarVariante = (idx) => {
    setForm((prev) => {
      if (prev.variantes.length <= 1) return prev;
      return {
        ...prev,
        variantes: prev.variantes.filter((_, i) => i !== idx),
      };
    });
  };

  const handleSubirFotoVariante = async (idx, archivo) => {
    if (!archivo) return;
    setError('');
    actualizarVariante(idx, 'subiendoFoto', true);
    try {
      const ruta = await subirFotoVariante(archivo);
      actualizarVariante(idx, 'imagen', ruta);
      setMensaje('Foto subida y asignada a la variante.');
    } catch (err) {
      setError(err?.message || 'No se pudo subir la foto de la variante');
    } finally {
      actualizarVariante(idx, 'subiendoFoto', false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!form.nombre.trim()) {
      setError('El nombre de la prenda es obligatorio.');
      return;
    }

    const variantesLimpias = form.variantes
      .map((v) => ({
        id: v.id,
        colorNombre: (v.colorNombre || 'Unico').trim(),
        colorHex: v.colorHex || '#111827',
        talleBase: (v.talleBase || 'Unico').trim(),
        stock: Math.max(0, Number(v.stock) || 0),
        precio: Number(v.precio || form.precioBase) || 0,
        imagen: (v.imagen || '').trim(),
      }))
      .filter((v) => v.talleBase);

    if (variantesLimpias.length === 0) {
      setError('Agrega al menos una variante con talle.');
      return;
    }

    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      categoriaId: form.categoriaId || null,
      descripcion: form.descripcion.trim(),
      precioBase: Number(form.precioBase) || variantesLimpias[0].precio,
      enOferta: Boolean(form.enOferta),
      deTemporada: Boolean(form.deTemporada),
      activa: Boolean(form.activa),
      variantes: variantesLimpias,
    };

    setGuardando(true);
    try {
      if (form.id) {
        await actualizarPrendaConVariantes(form.id, payload);
        setMensaje('Prenda y variantes actualizadas.');
      } else {
        await crearPrendaConVariantes(payload);
        setMensaje('Prenda creada con sus variantes.');
      }
      await cargarDatos();
      iniciarNueva();
    } catch (err) {
      setError(err?.message || 'No se pudo guardar la prenda.');
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleEstado = async (prenda) => {
    setError('');
    try {
      await cambiarEstadoPrenda(prenda.id, !prenda.activa);
      await cargarDatos();
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el estado');
    }
  };

  const handleEliminar = async (prenda) => {
    if (!window.confirm(`Eliminar "${prenda.nombre}" y sus variantes?`)) return;
    setError('');
    try {
      await eliminarPrenda(prenda.id);
      if (String(form.id) === String(prenda.id)) iniciarNueva();
      await cargarDatos();
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar la prenda');
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: 1020 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.4rem' }}>ABM de Prendas</h1>
          <small style={{ color: 'var(--muted)' }}>
            Carga y edita modelos con variantes de color, talle, stock e imagen.
          </small>
        </div>
        {form.id && (
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={iniciarNueva}>
            Nueva prenda
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.9rem',
        }}
      >
        <strong>{form.id ? `Editando prenda #${form.id}` : 'Nueva prenda'}</strong>

        <div className="row g-2">
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Codigo</label>
            <input
              type="text"
              className="form-control"
              value={form.codigo}
              onChange={(e) => setForm((p) => ({ ...p, codigo: e.target.value }))}
              placeholder="Ej. PUF-01"
            />
          </div>
          <div className="col-12 col-md-5">
            <label className="form-label small fw-semibold">Nombre</label>
            <input
              type="text"
              className="form-control"
              value={form.nombre}
              onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
              placeholder="Ej. Campera Puffer Corta"
              required
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Categoria</label>
            <select
              className="form-select"
              value={form.categoriaId}
              onChange={(e) => setForm((p) => ({ ...p, categoriaId: e.target.value }))}
            >
              <option value="">Sin categoria</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row g-2">
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Precio base</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={form.precioBase}
              onChange={(e) => setForm((p) => ({ ...p, precioBase: e.target.value }))}
              placeholder="84000"
            />
          </div>
          <div className="col-12 col-md-9">
            <label className="form-label small fw-semibold">Descripcion</label>
            <input
              type="text"
              className="form-control"
              value={form.descripcion}
              onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
              placeholder="Detalle breve de tela, calce o cuidado"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={form.enOferta}
              onChange={(e) => setForm((p) => ({ ...p, enOferta: e.target.checked }))}
            />
            En oferta
          </label>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={form.deTemporada}
              onChange={(e) => setForm((p) => ({ ...p, deTemporada: e.target.checked }))}
            />
            De temporada
          </label>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={form.activa}
              onChange={(e) => setForm((p) => ({ ...p, activa: e.target.checked }))}
            />
            Activa en tienda
          </label>
        </div>

        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong>Variantes (talle / color / stock)</strong>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={agregarVariante}>
              + Agregar variante
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {form.variantes.map((v, idx) => (
              <div
                key={v.id || `var-${idx}`}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 10,
                  padding: '0.75rem',
                  background: 'var(--surface-soft)',
                }}
              >
                <div className="row g-2 align-items-end">
                  <div className="col-6 col-md-2">
                    <label className="form-label small mb-1">Talle</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={v.talleBase}
                      onChange={(e) => actualizarVariante(idx, 'talleBase', e.target.value)}
                      placeholder="S / M / L"
                    />
                  </div>
                  <div className="col-6 col-md-2">
                    <label className="form-label small mb-1">Color</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={v.colorNombre}
                      onChange={(e) => actualizarVariante(idx, 'colorNombre', e.target.value)}
                      placeholder="Negro"
                    />
                  </div>
                  <div className="col-4 col-md-1">
                    <label className="form-label small mb-1">Hex</label>
                    <input
                      type="color"
                      className="form-control form-control-color form-control-sm w-100"
                      value={v.colorHex || '#111827'}
                      onChange={(e) => actualizarVariante(idx, 'colorHex', e.target.value)}
                    />
                  </div>
                  <div className="col-4 col-md-2">
                    <label className="form-label small mb-1">Stock</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={v.stock}
                      onChange={(e) => actualizarVariante(idx, 'stock', e.target.value)}
                    />
                  </div>
                  <div className="col-4 col-md-2">
                    <label className="form-label small mb-1">Precio</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={v.precio}
                      onChange={(e) => actualizarVariante(idx, 'precio', e.target.value)}
                      placeholder={form.precioBase || '0'}
                    />
                  </div>
                  <div className="col-12 col-md-3 d-flex gap-1">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={v.imagen}
                      onChange={(e) => actualizarVariante(idx, 'imagen', e.target.value)}
                      placeholder="/uploads/prendas/..."
                    />
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      disabled={form.variantes.length <= 1}
                      onClick={() => quitarVariante(idx)}
                    >
                      X
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                  {v.imagen && (
                    <FotoPrenda
                      src={v.imagen}
                      alt={`${form.nombre} ${v.colorNombre}`}
                      ratio="4 / 5"
                      style={{ width: 42, borderRadius: 6 }}
                    />
                  )}
                  <label className="btn btn-outline-secondary btn-sm mb-0">
                    {v.subiendoFoto ? 'Subiendo...' : 'Subir foto PC'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      disabled={v.subiendoFoto}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        handleSubirFotoVariante(idx, file);
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && <div style={{ color: '#b91c1c', fontWeight: 600 }}>{error}</div>}
        {mensaje && <div style={{ color: '#15803d', fontWeight: 600 }}>{mensaje}</div>}

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn btn-dark fw-bold" disabled={guardando}>
            {guardando ? 'Guardando...' : form.id ? 'Guardar cambios' : 'Crear prenda'}
          </button>
        </div>
      </form>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Prendas cargadas ({prendasFiltradas.length})</h2>
        <input
          type="search"
          className="form-control"
          style={{ maxWidth: 280 }}
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Buscar por nombre, talle o color..."
        />
      </div>

      {cargando ? (
        <p>Cargando prendas...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {prendasFiltradas.map((p) => (
            <article
              key={p.id}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <FotoPrenda
                  src={p.imagenPortada || p.variantes[0]?.imagen}
                  alt={p.nombre}
                  ratio="4 / 5"
                  style={{ width: 56, borderRadius: 8 }}
                />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{p.nombre}</strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                    {p.codigo ? `${p.codigo} · ` : ''}
                    {p.variantes.length} variante(s) · {p.activa ? 'Activa' : 'Inactiva'}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {p.variantes.map((v, i) => (
                      <span
                        key={v.id || i}
                        style={{
                          fontSize: '0.78rem',
                          padding: '2px 8px',
                          borderRadius: 999,
                          border: '1px solid var(--line)',
                          background: 'var(--surface-soft)',
                        }}
                      >
                        {v.talleBase} / {v.colorNombre} (stock {v.stock})
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => iniciarEdicion(p)}>
                    Editar
                  </button>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => handleToggleEstado(p)}>
                    {p.activa ? 'Desactivar' : 'Activar'}
                  </button>
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleEliminar(p)}>
                    Eliminar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}