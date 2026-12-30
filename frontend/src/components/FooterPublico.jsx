import React from 'react';

export  function FooterPublico({
  nombreTienda = 'TIENDA',
  telefonoWhatsapp = '5492664000000',
  ciudad = 'San Luis, Argentina',
  onNavegar,
}) {
  const anio = new Date().getFullYear();

  return (
    <footer className="footer-pub">
      <div className="footer-pub-grid">
        <div className="footer-pub-col brand">
          <h3>{nombreTienda}</h3>
          <p>Ropa urbana, básicos y cápsulas de temporada. Pedidos ágiles directo por WhatsApp.</p>
          <a
            className="footer-pub-wa"
            href={`https://wa.me/${telefonoWhatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            Consultar por WhatsApp
          </a>
        </div>

        <div className="footer-pub-col">
          <h4>Navegación</h4>
          <button type="button" onClick={() => onNavegar?.('home')}>Inicio</button>
          <button type="button" onClick={() => onNavegar?.('catalogo')}>Catálogo completo</button>
          <a href="#sec-ofertas">Ofertas</a>
          <a href="#sec-temporada">Temporada</a>
        </div>

        <div className="footer-pub-col">
          <h4>Atención</h4>
          <p>📍 {ciudad}</p>
          <p>🕒 Lun a Sáb · 9:00 a 20:00</p>
          <p>💬 Cambios dentro de los 15 días</p>
        </div>
      </div>

      <div className="footer-pub-bottom">
        <span>© {anio} {nombreTienda}. Todos los derechos reservados.</span>
        <button type="button" onClick={() => onNavegar?.('admin')}>Acceso vendedor</button>
      </div>
    </footer>
  );
}
export default FooterPublico;