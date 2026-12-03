import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/actualizar.css";

function Actualizar() {
  const [usuario, setUsuario] = useState(null);
  const [idCotizacion, setIdCotizacion] = useState(null);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);

  const [form, setForm] = useState({
    codigo: "",
    nombre: "",
    telefono: "",
    correo: "",
    direccion: "",
    cantidadEstimada: "",
    materiales: "",
    entrega: "",
    observaciones: "",
    estado: "",
  });

  const obtenerIdDesdeUrl = () => {
    const hash = window.location.hash || "";
    const queryIndex = hash.indexOf("?");
    if (queryIndex !== -1) {
      const params = new URLSearchParams(hash.slice(queryIndex));
      const idHash = params.get("id");
      if (idHash) return idHash;
    }

    const paramsSearch = new URLSearchParams(window.location.search);
    const idSearch = paramsSearch.get("id");
    if (idSearch) return idSearch;

    return sessionStorage.getItem("editar_cotizacion_id");
  };

  useEffect(() => {
    const sesion =
      sessionStorage.getItem("usuario") || localStorage.getItem("usuario");

    if (!sesion) {
      window.location.hash = "#login";
      return;
    }

    const userObj = JSON.parse(sesion);
    setUsuario(userObj);

    const id = obtenerIdDesdeUrl();
    setIdCotizacion(id);

    cargarCotizacion(id, userObj);
  }, []);

  const cargarCotizacion = async (id, userObj) => {
    if (!id) {
      setMensaje({
        texto: "No se encontró el ID de la cotización.",
        tipo: "error",
      });
      setBloqueado(true);
      setCargando(false);
      return;
    }

    setMensaje({ texto: "Cargando cotización...", tipo: "" });

    try {
      const tieneId = Number.isFinite(Number(userObj.id));
      const correoUsuario = String(userObj.correo || "").trim().toLowerCase();
      const rol = String(userObj.rol || "").toLowerCase().trim();

      let resultado = [];

      if (rol === "administrador" || rol === "empleado") {
        resultado = await sql`
          SELECT * FROM cotizaciones_obra
          WHERE id = ${Number(id)}
          LIMIT 1;
        `;
      } else if (tieneId) {
        resultado = await sql`
          SELECT * FROM cotizaciones_obra
          WHERE id = ${Number(id)}
            AND (id_usuario = ${Number(userObj.id)} OR LOWER(correo) = ${correoUsuario})
          LIMIT 1;
        `;
      } else {
        resultado = await sql`
          SELECT * FROM cotizaciones_obra
          WHERE id = ${Number(id)}
            AND LOWER(correo) = ${correoUsuario}
          LIMIT 1;
        `;
      }

      if (resultado.length === 0) {
        setMensaje({
          texto: "No puedes acceder a esta cotización.",
          tipo: "error",
        });
        setBloqueado(true);
        setCargando(false);
        return;
      }

      const cotizacion = resultado[0];
      const estadoActual = String(cotizacion.estado || "")
        .toLowerCase()
        .trim();

      setForm({
        codigo: cotizacion.codigo_seguimiento || "",
        nombre: cotizacion.nombre_cliente || "",
        telefono: cotizacion.telefono || "",
        correo: cotizacion.correo || "",
        direccion: cotizacion.direccion || "",
        cantidadEstimada: cotizacion.cantidad_estimada || "",
        materiales: cotizacion.materiales || "",
        entrega: cotizacion.entrega || "",
        observaciones: cotizacion.observaciones || "",
        estado: cotizacion.estado || "",
      });

      if (estadoActual !== "registrado") {
        setMensaje({
          texto:
            "Esta cotización ya no puede ser modificada porque su estado no es registrado.",
          tipo: "error",
        });
        setBloqueado(true);
      } else {
        setMensaje({
          texto: "Puedes modificar los datos de esta cotización.",
          tipo: "correcto",
        });
        setBloqueado(false);
      }
    } catch (error) {
      console.error("Error al cargar la cotización:", error);
      setMensaje({
        texto: "No se pudo cargar la cotización: " + error.message,
        tipo: "error",
      });
      setBloqueado(true);
    } finally {
      setCargando(false);
    }
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    if (!idCotizacion || !usuario) {
      setMensaje({ texto: "No se encontró la cotización.", tipo: "error" });
      return;
    }

    if (!form.nombre.trim()) {
      setMensaje({ texto: "Ingresa el nombre completo.", tipo: "error" });
      return;
    }

    if (!form.telefono.trim()) {
      setMensaje({ texto: "Ingresa el teléfono.", tipo: "error" });
      return;
    }

    if (!form.correo.trim()) {
      setMensaje({ texto: "Ingresa el correo electrónico.", tipo: "error" });
      return;
    }

    if (!form.cantidadEstimada.trim()) {
      setMensaje({ texto: "Ingresa la cantidad estimada.", tipo: "error" });
      return;
    }

    if (!form.entrega) {
      setMensaje({ texto: "Selecciona el tipo de entrega.", tipo: "error" });
      return;
    }

    const confirmar = window.confirm(
      "¿Estás seguro de guardar los cambios de esta cotización?"
    );
    if (!confirmar) return;

    setGuardando(true);

    try {
      const tieneId = Number.isFinite(Number(usuario.id));
      const correoUsuario = String(usuario.correo || "").trim().toLowerCase();
      const rol = String(usuario.rol || "").toLowerCase().trim();

      let resultado = [];

      if (rol === "administrador" || rol === "empleado") {
        resultado = await sql`
          UPDATE cotizaciones_obra
          SET
            nombre_cliente = ${form.nombre.trim()},
            telefono = ${form.telefono.trim()},
            correo = ${form.correo.trim().toLowerCase()},
            direccion = ${form.direccion.trim()},
            cantidad_estimada = ${form.cantidadEstimada.trim()},
            entrega = ${form.entrega},
            observaciones = ${form.observaciones.trim()}
          WHERE id = ${Number(idCotizacion)}
            AND LOWER(estado) = 'registrado'
          RETURNING id, codigo_seguimiento, estado;
        `;
      } else if (tieneId) {
        resultado = await sql`
          UPDATE cotizaciones_obra
          SET
            nombre_cliente = ${form.nombre.trim()},
            telefono = ${form.telefono.trim()},
            correo = ${form.correo.trim().toLowerCase()},
            direccion = ${form.direccion.trim()},
            cantidad_estimada = ${form.cantidadEstimada.trim()},
            entrega = ${form.entrega},
            observaciones = ${form.observaciones.trim()}
          WHERE id = ${Number(idCotizacion)}
            AND (id_usuario = ${Number(usuario.id)} OR LOWER(correo) = ${correoUsuario})
            AND LOWER(estado) = 'registrado'
          RETURNING id, codigo_seguimiento, estado;
        `;
      } else {
        resultado = await sql`
          UPDATE cotizaciones_obra
          SET
            nombre_cliente = ${form.nombre.trim()},
            telefono = ${form.telefono.trim()},
            correo = ${form.correo.trim().toLowerCase()},
            direccion = ${form.direccion.trim()},
            cantidad_estimada = ${form.cantidadEstimada.trim()},
            entrega = ${form.entrega},
            observaciones = ${form.observaciones.trim()}
          WHERE id = ${Number(idCotizacion)}
            AND LOWER(correo) = ${correoUsuario}
            AND LOWER(estado) = 'registrado'
          RETURNING id, codigo_seguimiento, estado;
        `;
      }

      if (resultado.length === 0) {
        setMensaje({
          texto:
            "No se pudo actualizar. Verifica que la cotización pertenezca a tu cuenta y que su estado sea registrado.",
          tipo: "error",
        });
        setGuardando(false);
        return;
      }

      setMensaje({
        texto: "¡Cotización actualizada correctamente!",
        tipo: "correcto",
      });

      setTimeout(() => {
        window.location.hash = "#consulta";
      }, 1200);
    } catch (error) {
      console.error("Error al actualizar cotización:", error);
      setMensaje({
        texto: "Ocurrió un error al actualizar la cotización: " + error.message,
        tipo: "error",
      });
      setGuardando(false);
    }
  };

  return (
    <section id="actualizar" className="pagina-seccion">
      <div className="titulo">
        <span className="etiqueta">MODIFICAR SOLICITUD</span>
        <h2>
          Actualizar <em>cotización</em>
        </h2>
        <p>
          Edita los datos de tu solicitud mientras se encuentre en estado{" "}
          <strong>registrado</strong>.
        </p>
      </div>

      <div className="contenedor-actualizar">
        {mensaje.texto && (
          <div id="mensaje-actualizar" className={`mensaje ${mensaje.tipo}`}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={guardarCambios} className="formulario-actualizar">
          <div className="fila">
            <div className="campo">
              <label htmlFor="codigo">Código de seguimiento</label>
              <input
                type="text"
                id="codigo"
                value={form.codigo}
                readOnly
                disabled
              />
            </div>

            <div className="campo">
              <label htmlFor="estado">Estado actual</label>
              <input
                type="text"
                id="estado"
                value={form.estado}
                readOnly
                disabled
              />
            </div>
          </div>

          <div className="campo">
            <label htmlFor="materiales">Productos / materiales</label>
            <textarea
              id="materiales"
              rows="2"
              value={form.materiales}
              readOnly
              disabled
            />
          </div>

          <div className="fila">
            <div className="campo">
              <label htmlFor="nombre">Nombre completo</label>
              <input
                type="text"
                id="nombre"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                disabled={bloqueado || cargando}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="telefono">Teléfono</label>
              <input
                type="text"
                id="telefono"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                disabled={bloqueado || cargando}
                required
              />
            </div>
          </div>

          <div className="fila">
            <div className="campo">
              <label htmlFor="correo">Correo electrónico</label>
              <input
                type="email"
                id="correo"
                value={form.correo}
                onChange={(e) => setForm({ ...form, correo: e.target.value })}
                disabled={bloqueado || cargando}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="direccion">Dirección del proyecto</label>
              <input
                type="text"
                id="direccion"
                value={form.direccion}
                onChange={(e) =>
                  setForm({ ...form, direccion: e.target.value })
                }
                disabled={bloqueado || cargando}
                required
              />
            </div>
          </div>

          <div className="fila">
            <div className="campo">
              <label htmlFor="cantidad-estimada">Cantidad estimada</label>
              <input
                type="text"
                id="cantidad-estimada"
                value={form.cantidadEstimada}
                onChange={(e) =>
                  setForm({ ...form, cantidadEstimada: e.target.value })
                }
                disabled={bloqueado || cargando}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="entrega">Tipo de entrega</label>
              <select
                id="entrega"
                value={form.entrega}
                onChange={(e) => setForm({ ...form, entrega: e.target.value })}
                disabled={bloqueado || cargando}
                required
              >
                <option value="">Selecciona una opción</option>
                <option value="tienda">Recojo en tienda</option>
                <option value="delivery">Delivery</option>
              </select>
            </div>
          </div>

          <div className="campo">
            <label htmlFor="observaciones">Observaciones adicionales</label>
            <textarea
              id="observaciones"
              rows="3"
              value={form.observaciones}
              onChange={(e) =>
                setForm({ ...form, observaciones: e.target.value })
              }
              disabled={bloqueado || cargando}
            />
          </div>

          <div className="acciones-formulario">
            <button
              type="button"
              className="btn-secundario"
              onClick={() => {
                window.location.hash = "#consulta";
              }}
            >
              Volver a mis cotizaciones
            </button>

            <button
              type="submit"
              className="btn-principal"
              disabled={bloqueado || cargando || guardando}
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Actualizar;