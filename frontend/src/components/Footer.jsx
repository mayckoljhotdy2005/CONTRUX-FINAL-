
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-contenido">
        <div className="footer-info">
          <h2>ConstruMax <span>Perú</span></h2>
          <p>
            Materiales y herramientas para hacer realidad
            tus proyectos de construcción.
          </p>
        </div>

        <div className="footer-enlaces">
          <h3>Enlaces rápidos</h3>
          <a href="#inicio">Inicio</a>
          <a href="#catalogo">Catálogo</a>
          <a href="#cotizacion">Cotización</a>
          <a href="#contacto">Contacto</a>
        </div>

        <div className="footer-contacto">
          <h3>Contáctanos</h3>
          <p>Huancayo, Junín - Perú</p>
          <p>Atención al cliente</p>
          <p>ConstruMax Perú</p>
        </div>
      </div>

      <div className="footer-final">
        <p>© 2026 ConstruMax Perú. Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}

export default Footer

