import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/consulta.css";

function Consulta() {
  const [usuario, setUsuario] = useState(null);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });
  const [actualizando, setActualizando] = useState(false);

  // 1. Verificar sesión y cargar cotizaciones del usuario
  useEffect(() => {
    const sesion =
      sessionStorage.getItem("usuario") || localStorage.getItem("usuario");

    if (!sesion) {
      window.location.hash = "#login";
      return;
    }

    const userObj = JSON.parse(sesion);
    setUsuario(userObj);
    cargarCotizaciones(userObj);
  }, []);

  // 2. Consultar cotizaciones_obra del usuario en Neon
  const cargarCotizaciones = async (userActual = usuario) => {
    if (!userActual) return;

    setMensaje({ texto: "Cargando tus cotizaciones...", tipo: "" });

    try {
      const tieneId = Number.isFinite(Number(userActual.id));
      const correoUsuario = String(userActual.correo || "").trim().toLowerCase();
      const rol = String(userActual.rol || "").toLowerCase().trim();

      let resultado = [];

      if (rol === "administrador" || rol === "empleado") {
        resultado = await sql`
          SELECT
            id,
            codigo_seguimiento,
            nombre_cliente,
            materiales,
            cantidad_estimada,
            estado,
            fecha_registro,
            id_usuario
          FROM cotizaciones_obra
          ORDER BY fecha_registro DESC;
        `;
      } else if (tieneId) {
        resultado = await sql`
          SELECT
            id,
            codigo_seguimiento,
            nombre_cliente,
            materiales,
            cantidad_estimada,
            estado,
            fecha_registro,
            id_usuario
          FROM cotizaciones_obra
          WHERE id_usuario = ${Number(userActual.id)}
             OR LOWER(correo) = ${correoUsuario}
          ORDER BY fecha_registro DESC;
        `;
      } else {
        resultado = await sql`
          SELECT
            id,
            codigo_seguimiento,
            nombre_cliente,
            materiales,
            cantidad_estimada,
            estado,
            fecha_registro,
            id_usuario
          FROM cotizaciones_obra
          WHERE LOWER(correo) = ${correoUsuario}
          ORDER BY fecha_registro DESC;
        `;
      }

      setCotizaciones(resultado);
      setMensaje({
        texto: `${resultado.length} cotización(es) encontrada(s).`,
        tipo: "correcto",
      });
    } catch (error) {
      console.error("Error al consultar cotizaciones:", error);
      setMensaje({
        texto: "No se pudieron cargar tus cotizaciones: " + error.message,
        tipo: "error",
      });
    }
  };

  const manejarActualizarLista = async () => {
    setActualizando(true);
    await cargarCotizaciones();
    setActualizando(false);
  };

  const formatoFecha = (fecha) => {
    if (!fecha) return "Sin fecha";
    const fechaConvertida = new Date(fecha);
    if (Number.isNaN(fechaConvertida.getTime())) return "Sin fecha";
    return fechaConvertida.toLocaleString("es-PE", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const verDetalle = (cotizacion) => {
    alert(
      `Cotización ID: ${cotizacion.id}\n` +
        `Código: ${cotizacion.codigo_seguimiento}\n` +
        `Estado: ${cotizacion.estado || "Registrado"}\n\n` +
        `Esta cotización pertenece a tu cuenta.`
    );
  };

  const irAActualizar = (id) => {
    sessionStorage.setItem("editar_cotizacion_id", id);
    window.location.hash = `#actualizar?id=${id}`;
  };

  return (
    <section id="consulta">
      {/* ENCABEZADO */}
      <div className="titulo">
        <span className="etiqueta">ATENCIÓN AL CLIENTE</span>

        <h2>
          Consulta de <em>cotizaciones</em>
        </h2>

        <p>
          Revisa el estado y seguimiento en tiempo real de todas las
          cotizaciones registradas en tu cuenta.
        </p>

        <div className="forma forma-1"></div>
        <div className="forma forma-2"></div>
      </div>

      <div className="pagina">
        {/* BIENVENIDA DEL USUARIO */}
        <div className="usuario">
          <div>
            <h3>BIENVENIDO A CONSTRUMAX PERÚ</h3>
            <p id="nombre-usuario">
              {usuario
                ? `Hola, ${usuario.nombre}. Aquí puedes consultar tus cotizaciones.`
                : "Cargando información de usuario..."}
            </p>
          </div>

          <div className="usuario-icono">📋</div>

          <div className="aro aro-1"></div>
          <div className="aro aro-2"></div>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="contenedor-consulta">
          <div className="encabezado-consulta">
            <div>
              <h3>Mis cotizaciones</h3>
              <p>
                Consulta tus solicitudes registradas y actualiza las que aún
                están pendientes.
              </p>
            </div>

            <button
              type="button"
              id="btn-actualizar"
              disabled={actualizando}
              onClick={manejarActualizarLista}
            >
              {actualizando ? "Actualizando..." : "Actualizar"}
            </button>
          </div>

          {mensaje.texto && (
            <div id="mensaje-consulta" className={`mensaje ${mensaje.tipo}`}>
              {mensaje.texto}
            </div>
          )}

          {/* LISTA DE COTIZACIONES DEL USUARIO */}
          <div id="lista-cotizaciones">
            {cotizaciones.length === 0 ? (
              <div className="sin-cotizaciones">
                <h3>No tienes cotizaciones registradas</h3>
                <p>
                  Cuando registres una cotización, aparecerá aquí.
                </p>
                <a href="#catalogo">Ir al catálogo</a>
              </div>
            ) : (
              cotizaciones.map((cotizacion) => {
                const estado = String(cotizacion.estado || "")
                  .toLowerCase()
                  .trim();
                const puedeActualizar = estado === "registrado";

                return (
                  <article className="tarjeta-cotizacion" key={cotizacion.id}>
                    <div className="cabecera-cotizacion">
                      <div>
                        <span className="etiqueta-codigo">COTIZACIÓN</span>
                        <h3>{cotizacion.codigo_seguimiento}</h3>
                      </div>

                      <span
                        className={`estado estado-${estado.replace(/\s+/g, "-")}`}
                      >
                        {cotizacion.estado || "Sin estado"}
                      </span>
                    </div>

                    <div className="datos-cotizacion">
                      <div>
                        <strong>Cliente</strong>
                        <p>{cotizacion.nombre_cliente || "-"}</p>
                      </div>

                      <div>
                        <strong>Cantidad estimada</strong>
                        <p>{cotizacion.cantidad_estimada || "-"}</p>
                      </div>

                      <div>
                        <strong>Fecha de registro</strong>
                        <p>{formatoFecha(cotizacion.fecha_registro)}</p>
                      </div>
                    </div>

                    <div className="materiales-cotizacion">
                      <strong>Productos / materiales</strong>
                      <p>{cotizacion.materiales || "Sin información"}</p>
                    </div>

                    <div className="acciones-cotizacion">
                      <button
                        type="button"
                        className="btn-ver-detalle"
                        onClick={() => verDetalle(cotizacion)}
                      >
                        Ver detalle
                      </button>

                      {puedeActualizar ? (
                        <button
                          type="button"
                          className="btn-actualizar-cotizacion"
                          onClick={() => irAActualizar(cotizacion.id)}
                        >
                          Actualizar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-actualizar-cotizacion"
                          disabled
                        >
                          No editable
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Consulta;