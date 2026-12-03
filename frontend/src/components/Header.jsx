import Navbar from './Navbar'
import './Header.css'

function Header() {
  return (
    <header className="encabezado">
      <a href="#inicio" className="logo">
        <div className="logo-icono">C</div>

        <div>
          <h1>
            ConstruMax <span>Perú</span>
          </h1>
          <p>Materiales y herramientas para tus proyectos</p>
        </div>
      </a>

      <Navbar />
    </header>
  )
}

export default Header