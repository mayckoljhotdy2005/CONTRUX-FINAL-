import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/actualizar.css";

function Actualizar() {
  const [usuario, setUsuario] = useState(null);
  const [idCotizacion, setIdCotizacion] = useState(null);
  const [puedeEditar, setPuedeEditar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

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

  useEffect(() => {
    const sesion =
      sessionStorage.getItem("usuario") || localStorage.getItem("usuario");

    if (!sesion) {
      window.location.hash = "#login";
      return;
    }

    const userObj = JSON.parse(sesion);
    setUsuario(userObj);

    const hash = window.location.hash;
    const queryString = hash.includes("?") ? hash.split("?")[1] : "";
    const params = new URLSearchParams(queryString);
    const idUrl =
      params.get("id") || sessionStorage.getItem("editar_cotizacion_id");

    if (!idUrl) {
      setMensaje({
        texto: "No se encontró el ID de la cotización.",
        tipo: "error",
      });
      return;
    }

    setIdCotizacion(idUrl);
    cargarCotizacion(idUrl, userObj);
  }, []);

  const cargarCotizacion = async (id, userObj) => {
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
        setPuedeEditar(false);
        return;
      }

      const cot = resultado[0];
      const esRegistrado =
        String(cot.estado || "").toLowerCase().trim() === "registrado";

      setForm({
        codigo: cot.codigo_seguimiento || "",
        nombre: cot.nombre_cliente || "",
        telefono: cot.telefono || "",
        correo: cot.correo || "",
        direccion: cot.direccion || "",
        cantidadEstimada: cot.cantidad_estimada || "",
        materiales: cot.materiales || "",
        entrega: cot.entrega || "",
        observaciones: cot.observaciones || "",
        estado: cot.estado || "",
      });

      if (!esRegistrado) {
        setMensaje({
          texto:
            "Esta cotización ya no puede ser modificada porque su estado no es registrado.",
          tipo: "error",
        });
        setPuedeEditar(false);
      } else {
        setMensaje({
          texto: "Puedes modificar los datos de esta cotización.",
          tipo: "correcto",
        });
        setPuedeEditar(true);
      }
    } catch (error) {
      console.error("Error al cargar la cotización:", error);
      setMensaje({
        texto: "No se pudo cargar la cotización: " + error.message,
        tipo: "error",
      });
    }
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    if (!idCotizacion || !usuario || !puedeEditar) return;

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
          Modifica los datos de tu solicitud mientras se encuentre en estado
          registrado.
        </p>
      </div>

      {mensaje.texto && (
        <div id="mensaje-actualizar" className={`mensaje ${mensaje.tipo}`}>
          {mensaje.texto}
        </div>
      )}

      <div className="formulario-contenedor">
        <form onSubmit={guardarCambios}>
          <label htmlFor="codigo">Código de seguimiento</label>
          <input type="text" id="codigo" value={form.codigo} disabled />

          <label htmlFor="estado">Estado actual</label>
          <input type="text" id="estado" value={form.estado} disabled />

          <label htmlFor="materiales">Productos / materiales</label>
          <textarea id="materiales" rows="2" value={form.materiales} disabled />

          <label htmlFor="nombre">Nombre completo</label>
          <input
            type="text"
            id="nombre"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            disabled={!puedeEditar}
            required
          />

          <label htmlFor="telefono">Teléfono</label>
          <input
            type="text"
            id="telefono"
            value={form.telefono}
            onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            disabled={!puedeEditar}
            required
          />

          <label htmlFor="correo">Correo electrónico</label>
          <input
            type="email"
            id="correo"
            value={form.correo}
            onChange={(e) => setForm({ ...form, correo: e.target.value })}
            disabled={!puedeEditar}
            required
          />

          <label htmlFor="direccion">Dirección del proyecto</label>
          <input
            type="text"
            id="direccion"
            value={form.direccion}
            onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            disabled={!puedeEditar}
          />

          <label htmlFor="cantidad-estimada">Cantidad estimada</label>
          <input
            type="text"
            id="cantidad-estimada"
            value={form.cantidadEstimada}
            onChange={(e) =>
              setForm({ ...form, cantidadEstimada: e.target.value })
            }
            disabled={!puedeEditar}
            required
          />

          <label htmlFor="entrega">Tipo de entrega</label>
          <select
            id="entrega"
            value={form.entrega}
            onChange={(e) => setForm({ ...form, entrega: e.target.value })}
            disabled={!puedeEditar}
            required
          >
            <option value="">Selecciona el tipo de entrega</option>
            <option value="tienda">Recojo en tienda</option>
            <option value="delivery">Delivery</option>
          </select>

          <label htmlFor="observaciones">Observaciones adicionales</label>
          <textarea
            id="observaciones"
            rows="3"
            value={form.observaciones}
            onChange={(e) =>
              setForm({ ...form, observaciones: e.target.value })
            }
            disabled={!puedeEditar}
          />

          <div style={{ display: "flex", gap: "12px", marginTop: "15px" }}>
            <button
              type="button"
              className="btn-cancelar"
              onClick={() => (window.location.hash = "#consulta")}
            >
              Volver
            </button>

            <button
              type="submit"
              id="btn-guardar"
              className="btn-principal"
              disabled={!puedeEditar || guardando}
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