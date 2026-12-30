const TELEFONO_TIENDA = '5492664000000';

export default function ContactoPage() {
  return (
    <div style={{ padding: '1.25rem 1rem', maxWidth: 640, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.35rem', margin: '0 0 0.5rem' }}>Contacto</h1>
      <p style={{ color: '#4b5563', margin: '0 0 1.25rem' }}>
        Consultas de talles, cambios o pedidos mayoristas directo con el local.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
        <div><strong>Ubicación:</strong> San Luis, Argentina</div>
        <div><strong>Horarios:</strong> Lun a Sáb · 9:00 a 20:00</div>
        <div><strong>Cambios:</strong> Hasta 15 días con etiqueta</div>
      </div>

      <a
        href={`https://wa.me/${TELEFONO_TIENDA}?text=${encodeURIComponent('¡Hola! Quería hacer una consulta.')}`}
        target="_blank"
        rel="noreferrer"
        style={{
          display: 'inline-block',
          padding: '0.75rem 1.15rem',
          borderRadius: 10,
          background: '#25D366',
          color: '#0b2e18',
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        Escribir por WhatsApp
      </a>
    </div>
  );
}