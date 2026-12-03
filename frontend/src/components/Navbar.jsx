import { useState, useEffect } from "react";

function Navbar() {
  const [hashActual, setHashActual] = useState(
    window.location.hash || "#inicio"
  );
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const actualizarEstado = () => {
      setHashActual(window.location.hash || "#inicio");
      const sesion =
        sessionStorage.getItem("usuario") || localStorage.getItem("usuario");
      if (sesion) {
        try {
          setUsuario(JSON.parse(sesion));
        } catch {
          setUsuario(null);
        }
      } else {
        setUsuario(null);
      }
    };

    actualizarEstado();
    window.addEventListener("hashchange", actualizarEstado);
    window.addEventListener("storage", actualizarEstado);

    return () => {
      window.removeEventListener("hashchange", actualizarEstado);
      window.removeEventListener("storage", actualizarEstado);
    };
  }, []);

  const cerrarSesion = (e) => {
    e.preventDefault();
    sessionStorage.removeItem("usuario");
    localStorage.removeItem("usuario");
    setUsuario(null);
    setMenuAbierto(false);
    window.location.hash = "#inicio";
  };

  const rutaBase = hashActual.split("?")[0];
  const esActivo = (hash) => (rutaBase === hash ? "active" : "");

  return (
    <>
      <button
        type="button"
        className="menu-boton"
        aria-label="Abrir menú"
        onClick={() => setMenuAbierto((prev) => !prev)}
      >
        ☰
      </button>

      <nav className={`menu ${menuAbierto ? "abierto" : ""}`}>
        <ul>
          <li>
            <a
              href="#inicio"
              className={esActivo("#inicio")}
              onClick={() => setMenuAbierto(false)}
            >
              Inicio
            </a>
          </li>
          <li>
            <a
              href="#catalogo"
              className={esActivo("#catalogo")}
              onClick={() => setMenuAbierto(false)}
            >
              Catálogo
            </a>
          </li>
          <li>
            <a
              href="#cotizacion"
              className={esActivo("#cotizacion")}
              onClick={() => setMenuAbierto(false)}
            >
              Cotización
            </a>
          </li>
          <li>
            <a
              href="#consulta"
              className={esActivo("#consulta")}
              onClick={() => setMenuAbierto(false)}
            >
              Mis cotizaciones
            </a>
          </li>
          <li>
            <a
              href="#pago"
              className={esActivo("#pago")}
              onClick={() => setMenuAbierto(false)}
            >
              Pago
            </a>
          </li>
          <li>
            <a
              href="#contacto"
              className={esActivo("#contacto")}
              onClick={() => setMenuAbierto(false)}
            >
              Contacto
            </a>
          </li>

          {usuario ? (
            <li>
              <a
                href="#cerrar-sesion"
                className="btn-login"
                onClick={cerrarSesion}
              >
                Cerrar sesión
              </a>
            </li>
          ) : (
            <li>
              <a
                href="#login"
                className="btn-login"
                onClick={() => setMenuAbierto(false)}
              >
                Iniciar sesión
              </a>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}

export default Navbar;