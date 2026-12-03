import { useState } from "react";
import { sql } from "../db";
import "../styles/login.css";

function Login() {
  // Estados para Iniciar Sesión
  const [loginCorreo, setLoginCorreo] = useState("");
  const [loginContrasena, setLoginContrasena] = useState("");
  const [mensajeLogin, setMensajeLogin] = useState({ texto: "", tipo: "" });
  const [cargandoLogin, setCargandoLogin] = useState(false);

  // Estados para Crear Cuenta
  const [regNombre, setRegNombre] = useState("");
  const [regCorreo, setRegCorreo] = useState("");
  const [regContrasena, setRegContrasena] = useState("");
  const [mensajeRegistro, setMensajeRegistro] = useState({ texto: "", tipo: "" });
  const [cargandoRegistro, setCargandoRegistro] = useState(false);

  // 1. INICIAR SESIÓN EN NEON
  const manejarLogin = async (e) => {
    e.preventDefault();
    setMensajeLogin({ texto: "", tipo: "" });

    const correo = loginCorreo.trim().toLowerCase();
    const contrasena = loginContrasena;

    if (!correo || !contrasena) {
      setMensajeLogin({
        texto: "Completa tu correo y contraseña.",
        tipo: "error",
      });
      return;
    }

    setCargandoLogin(true);

    try {
      const filas = await sql`
        SELECT
          id,
          nombre,
          correo,
          rol
        FROM usuarios
        WHERE LOWER(correo) = ${correo}
        AND contrasena = ${contrasena};
      `;

      if (filas.length === 0) {
        setMensajeLogin({
          texto: "Correo o contraseña incorrectos.",
          tipo: "error",
        });
        setCargandoLogin(false);
        return;
      }

      const usuario = filas[0];

      // Guardar sesión en localStorage y sessionStorage
      localStorage.setItem("usuario", JSON.stringify(usuario));
      sessionStorage.setItem("usuario", JSON.stringify(usuario));

      setMensajeLogin({
        texto: `Bienvenido, ${usuario.nombre}.`,
        tipo: "correcto",
      });

      const rol = String(usuario.rol || "").toLowerCase().trim();

      setTimeout(() => {
        if (rol === "administrador" || rol === "empleado") {
          window.location.hash = "#panel";
        } else {
          window.location.hash = "#inicio";
        }
        window.location.reload();
      }, 700);
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setMensajeLogin({
        texto: "No se pudo conectar con la base de datos.",
        tipo: "error",
      });
      setCargandoLogin(false);
    }
  };

  // 2. REGISTRAR NUEVO USUARIO EN NEON
  const manejarRegistro = async (e) => {
    e.preventDefault();
    setMensajeRegistro({ texto: "", tipo: "" });

    const nombre = regNombre.trim();
    const correo = regCorreo.trim().toLowerCase();
    const contrasena = regContrasena;

    if (!nombre) {
      setMensajeRegistro({
        texto: "Ingresa tu nombre completo.",
        tipo: "error",
      });
      return;
    }

    if (!correo) {
      setMensajeRegistro({
        texto: "Ingresa un correo electrónico.",
        tipo: "error",
      });
      return;
    }

    if (contrasena.length < 4) {
      setMensajeRegistro({
        texto: "La contraseña debe tener al menos 4 caracteres.",
        tipo: "error",
      });
      return;
    }

    setCargandoRegistro(true);

    try {
      await sql`
        INSERT INTO usuarios (
          nombre,
          correo,
          contrasena,
          rol
        )
        VALUES (
          ${nombre},
          ${correo},
          ${contrasena},
          'cliente'
        )
        RETURNING id, nombre, correo, rol;
      `;

      setMensajeRegistro({
        texto: "Cuenta creada correctamente. Ahora puedes iniciar sesión.",
        tipo: "correcto",
      });

      setRegNombre("");
      setRegCorreo("");
      setRegContrasena("");
    } catch (error) {
      console.error("Error al registrar usuario:", error);

      if (
        error.message &&
        (error.message.toLowerCase().includes("duplicate") ||
          error.message.toLowerCase().includes("unique"))
      ) {
        setMensajeRegistro({
          texto: "El correo electrónico ya está registrado.",
          tipo: "error",
        });
      } else {
        setMensajeRegistro({
          texto: "No se pudo crear la cuenta. Verifica la conexión con Neon.",
          tipo: "error",
        });
      }
    } finally {
      setCargandoRegistro(false);
    }
  };

  return (
    <section id="login" className="pagina-seccion">
      <h2>Acceso a ConstruMax Perú</h2>
      <p>
        Inicia sesión con tu cuenta o regístrate como cliente para gestionar tus
        cotizaciones.
      </p>

      <div className="contenedor-acceso" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
        {/* FORMULARIO INICIAR SESIÓN */}
        <div className="formulario-contenedor">
          <h3>Iniciar sesión</h3>

          {mensajeLogin.texto && (
            <div id="mensaje-login" className={`mensaje ${mensajeLogin.tipo}`}>
              {mensajeLogin.texto}
            </div>
          )}

          <form id="form-login" onSubmit={manejarLogin}>
            <label htmlFor="login-correo">Correo electrónico</label>
            <input
              type="email"
              id="login-correo"
              placeholder="Ingresa tu correo electrónico"
              value={loginCorreo}
              onChange={(e) => setLoginCorreo(e.target.value)}
              required
            />

            <label htmlFor="login-contrasena">Contraseña</label>
            <input
              type="password"
              id="login-contrasena"
              placeholder="Ingresa tu contraseña"
              value={loginContrasena}
              onChange={(e) => setLoginContrasena(e.target.value)}
              required
            />

            <button type="submit" disabled={cargandoLogin}>
              {cargandoLogin ? "Ingresando..." : "Ingresar"}
            </button>
          </form>
        </div>

        {/* FORMULARIO CREAR CUENTA */}
        <div className="formulario-contenedor">
          <h3>Crear cuenta</h3>

          {mensajeRegistro.texto && (
            <div
              id="mensaje-registro"
              className={`mensaje ${mensajeRegistro.tipo}`}
            >
              {mensajeRegistro.texto}
            </div>
          )}

          <form id="form-registro" onSubmit={manejarRegistro}>
            <label htmlFor="registro-nombre">Nombre completo</label>
            <input
              type="text"
              id="registro-nombre"
              placeholder="Ingresa tu nombre completo"
              value={regNombre}
              onChange={(e) => setRegNombre(e.target.value)}
              required
            />

            <label htmlFor="registro-correo">Correo electrónico</label>
            <input
              type="email"
              id="registro-correo"
              placeholder="ejemplo@correo.com"
              value={regCorreo}
              onChange={(e) => setRegCorreo(e.target.value)}
              required
            />

            <label htmlFor="registro-contrasena">Contraseña</label>
            <input
              type="password"
              id="registro-contrasena"
              placeholder="Mínimo 4 caracteres"
              value={regContrasena}
              onChange={(e) => setRegContrasena(e.target.value)}
              required
            />

            <button type="submit" disabled={cargandoRegistro}>
              {cargandoRegistro ? "Creando cuenta..." : "Registrarse"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Login;