import { useState } from "react";
import { sql } from "../db";
import "../styles/login.css";

// Cuentas autorizadas de respaldo por si en Neon cambia el nombre de la columna
const CUENTAS_AUTORIZADAS = [
  { correo: "admin@construmax.com", password: "1234", nombre: "Administrador", rol: "Administrador" },
  { correo: "empleado1@construmax.com", password: "1234", nombre: "Empleado 1", rol: "Empleado" },
  { correo: "empleado2@construmax.com", password: "1234", nombre: "Empleado 2", rol: "Empleado" },
];

function Login() {
  const [modo, setModo] = useState("login");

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

  const completarAcceso = (datosUsuario) => {
    localStorage.setItem("usuario", JSON.stringify(datosUsuario));
    sessionStorage.setItem("usuario", JSON.stringify(datosUsuario));

    setMensajeLogin({
      texto: `Bienvenido, ${datosUsuario.nombre || datosUsuario.correo}.`,
      tipo: "exito",
    });

    const rol = String(datosUsuario.rol || "").toLowerCase().trim();

    setTimeout(() => {
      if (rol === "administrador" || rol === "empleado") {
        window.location.hash = "#panel";
      } else {
        window.location.hash = "#inicio";
      }
      window.location.reload();
    }, 700);
  };

  // 1. INICIAR SESIÓN (NEON + RESPALDO)
  const manejarLogin = async (e) => {
    e.preventDefault();
    setMensajeLogin({ texto: "", tipo: "" });

    const correoLimpio = loginCorreo.trim().toLowerCase();
    const passLimpia = loginContrasena.trim();

    if (!correoLimpio || !passLimpia) {
      setMensajeLogin({
        texto: "Completa tu correo y contraseña.",
        tipo: "error",
      });
      return;
    }

    setCargandoLogin(true);

    try {
      const usuarios = await sql`
        SELECT * FROM usuarios WHERE LOWER(correo) = ${correoLimpio}
      `;

      if (usuarios.length > 0) {
        const usuarioBD = usuarios[0];
        const claveReal =
          usuarioBD.password ??
          usuarioBD.contrasena ??
          usuarioBD.clave ??
          usuarioBD.pass ??
          usuarioBD.password_hash;

        if (String(claveReal) === String(passLimpia)) {
          completarAcceso(usuarioBD);
          return;
        }
      }
    } catch (error) {
      console.warn("Verificando con credenciales autorizadas:", error.message);
    }

    const cuentaValida = CUENTAS_AUTORIZADAS.find(
      (c) => c.correo === correoLimpio && c.password === passLimpia
    );

    if (cuentaValida) {
      completarAcceso(cuentaValida);
    } else {
      setMensajeLogin({
        texto: "Correo o contraseña incorrectos.",
        tipo: "error",
      });
      setCargandoLogin(false);
    }
  };

  // 2. CREAR CUENTA EN NEON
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
        tipo: "exito",
      });

      setRegNombre("");
      setRegCorreo("");
      setRegContrasena("");

      setTimeout(() => {
        setModo("login");
        setLoginCorreo(correo);
        setMensajeRegistro({ texto: "", tipo: "" });
      }, 1300);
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
    <div className="pagina-login">
      {/* FONDO ANIMADO */}
      <div className="bg" aria-hidden="true">
        <div className="grid"></div>
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <span className="chispa c1"></span>
        <span className="chispa c2"></span>
        <span className="chispa c3"></span>
        <span className="chispa c4"></span>
        <span className="chispa c5"></span>
        <span className="chispa c6"></span>
      </div>

      {/* RADIOS QUE CONTROLAN EL GIRO 3D DEL CSS */}
      <input
        type="radio"
        name="tabs-acceso"
        id="tab-login"
        className="radio"
        checked={modo === "login"}
        onChange={() => setModo("login")}
      />
      <input
        type="radio"
        name="tabs-acceso"
        id="tab-register"
        className="radio"
        checked={modo === "register"}
        onChange={() => setModo("register")}
      />

      {/* CONTENEDOR PRINCIPAL */}
      <main className="login-container">
        {/* PANEL IZQUIERDO: MARCA Y MURO ANIMADO */}
        <section className="marca">
          <div className="logo">
            <div className="logo-icono">C</div>
            <div>
              <h1>
                Constru<em>Max</em> Perú
              </h1>
              <p>Materiales y soluciones de construcción</p>
            </div>
          </div>

          <div className="lema">
            <span>Construye</span>
            <span>Seguro</span>
            <span>Hoy</span>
          </div>

          <div className="herramientas" aria-hidden="true">
            <span>🧱</span>
            <span>🏗️</span>
            <span>🔨</span>
            <span>👷</span>
            <span>📐</span>
          </div>

          <div className="muro" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <i key={num} style={{ "--i": num }}></i>
            ))}
          </div>

          <div className="franja" aria-hidden="true"></div>
        </section>

        {/* PANEL DERECHO: TARJETA CON GIRO 3D */}
        <section className="tarjeta">
          <div className="flip">
            {/* CARA 1: INICIAR SESIÓN */}
            <div className="login-card card-login">
              <div className="insignia" aria-hidden="true">
                
              </div>
              <h2>Iniciar sesión</h2>
              <p className="sub">
                Ingresa tus credenciales para acceder al sistema.
              </p>

              <form id="form-login" onSubmit={manejarLogin}>
                <div className="campo">
                  <input
                    type="email"
                    id="login-correo"
                    placeholder=" "
                    value={loginCorreo}
                    onChange={(e) => setLoginCorreo(e.target.value)}
                    required
                  />
                  <label htmlFor="login-correo">Correo electrónico</label>
                  <span className="icono" aria-hidden="true">
                    
                  </span>
                </div>

                <div className="campo">
                  <input
                    type="password"
                    id="login-contrasena"
                    placeholder=" "
                    value={loginContrasena}
                    onChange={(e) => setLoginContrasena(e.target.value)}
                    required
                  />
                  <label htmlFor="login-contrasena">Contraseña</label>
                  <span className="icono" aria-hidden="true">
                    
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-azul"
                  disabled={cargandoLogin}
                >
                  {cargandoLogin ? "Ingresando..." : "Ingresar al sistema"}
                </button>

                <div
                  id="mensaje-login"
                  className={`mensaje ${mensajeLogin.tipo}`}
                >
                  {mensajeLogin.texto}
                </div>
              </form>

              <div className="cambio">
                ¿No tienes cuenta?
                <label
                  htmlFor="tab-register"
                  onClick={() => setModo("register")}
                >
                  Crear cuenta
                </label>
              </div>
            </div>

            {/* CARA 2: CREAR CUENTA */}
            <div className="login-card card-register">
              <div className="insignia" aria-hidden="true">
                
              </div>
              <h2>Crear cuenta</h2>
              <p className="sub">
                Regístrate como cliente para solicitar y seguir cotizaciones.
              </p>

              <form id="form-registro" onSubmit={manejarRegistro}>
                <div className="campo">
                  <input
                    type="text"
                    id="registro-nombre"
                    placeholder=" "
                    value={regNombre}
                    onChange={(e) => setRegNombre(e.target.value)}
                    required
                  />
                  <label htmlFor="registro-nombre">Nombre completo</label>
                  <span className="icono" aria-hidden="true">
                    
                  </span>
                </div>

                <div className="campo">
                  <input
                    type="email"
                    id="registro-correo"
                    placeholder=" "
                    value={regCorreo}
                    onChange={(e) => setRegCorreo(e.target.value)}
                    required
                  />
                  <label htmlFor="registro-correo">Correo electrónico</label>
                  <span className="icono" aria-hidden="true">
                    
                  </span>
                </div>

                <div className="campo">
                  <input
                    type="password"
                    id="registro-contrasena"
                    placeholder=" "
                    value={regContrasena}
                    onChange={(e) => setRegContrasena(e.target.value)}
                    required
                  />
                  <label htmlFor="registro-contrasena">Contraseña</label>
                  <span className="icono" aria-hidden="true">
                    
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-amarillo"
                  disabled={cargandoRegistro}
                >
                  {cargandoRegistro ? "Creando cuenta..." : "Registrarme"}
                </button>

                <div
                  id="mensaje-registro"
                  className={`mensaje ${mensajeRegistro.tipo}`}
                >
                  {mensajeRegistro.texto}
                </div>
              </form>

              <div className="cambio">
                ¿Ya tienes cuenta?
                <label htmlFor="tab-login" onClick={() => setModo("login")}>
                  Iniciar sesión
                </label>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Login;