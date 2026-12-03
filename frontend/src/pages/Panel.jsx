import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/panel.css";

function Panel() {
  const [usuario, setUsuario] = useState(null);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({
    codigo: "",
    nombre: "",
    telefono: "",
    correo: "",
    direccion: "",
    cantidad: "",
    entrega: "",
    estado: "registrado",
    materiales: "",
    observaciones: "",
  });

  useEffect(() => {
    const sesion =
      sessionStorage.getItem("usuario") || localStorage.getItem("usuario");
    if (!sesion) {
      window.location.hash = "#login";
      return;
    }
    setUsuario(JSON.parse(sesion));
    cargarCotizaciones();
  }, []);

  const cargarCotizaciones = async () => {
    setCargando(true);
    setMensaje("");
    try {
      const datos = await sql`
        SELECT
          id,
          codigo_seguimiento,
          nombre_cliente,
          telefono,
          correo,
          direccion,
          cantidad_estimada,
          materiales,
          entrega,
          observaciones,
          estado,
          fecha_registro
        FROM cotizaciones_obra
        ORDER BY fecha_registro DESC, id DESC;
      `;
      setCotizaciones(datos);
    } catch (error) {
      console.error("Error cargando cotizaciones:", error);
      setMensaje("Error al cargar las cotizaciones: " + error.message);
    } finally {
      setCargando(false);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    sessionStorage.removeItem("usuario");
    window.location.hash = "#login";
    window.location.reload();
  };

  const normalizarEstado = (estado) =>
    String(estado || "").toLowerCase().trim();

  const total = cotizaciones.length;
  const registradas = cotizaciones.filter(
    (c) => normalizarEstado(c.estado) === "registrado"
  ).length;
  const enProceso = cotizaciones.filter(
    (c) => normalizarEstado(c.estado) === "en proceso"
  ).length;
  const finalizadas = cotizaciones.filter(
    (c) => normalizarEstado(c.estado) === "finalizado"
  ).length;

  const cotizacionesFiltradas = cotizaciones.filter((c) => {
    const texto = busqueda.toLowerCase().trim();
    const coincideTexto =
      !texto ||
      (c.codigo_seguimiento || "").toLowerCase().includes(texto) ||
      (c.nombre_cliente || "").toLowerCase().includes(texto) ||
      (c.correo || "").toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === "" ||
      normalizarEstado(c.estado) === normalizarEstado(filtroEstado);

    return coincideTexto && coincideEstado;
  });

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm({
      codigo: "CMX-" + Math.floor(100000 + Math.random() * 900000),
      nombre: "",
      telefono: "",
      correo: "",
      direccion: "",
      cantidad: "",
      entrega: "",
      estado: "registrado",
      materiales: "",
      observaciones: "",
    });
    setModalAbierto(true);
  };

  const abrirEditar = (cot) => {
    setEditandoId(cot.id);
    setForm({
      codigo: cot.codigo_seguimiento || "",
      nombre: cot.nombre_cliente || "",
      telefono: cot.telefono || "",
      correo: cot.correo || "",
      direccion: cot.direccion || "",
      cantidad: cot.cantidad_estimada || "",
      entrega: cot.entrega || "",
      estado: cot.estado || "registrado",
      materiales: cot.materiales || "",
      observaciones: cot.observaciones || "",
    });
    setModalAbierto(true);
  };

  const guardarCotizacion = async (e) => {
    e.preventDefault();
    try {
      if (editandoId) {
        await sql`
          UPDATE cotizaciones_obra SET
            codigo_seguimiento = ${form.codigo},
            nombre_cliente = ${form.nombre},
            telefono = ${form.telefono},
            correo = ${form.correo},
            direccion = ${form.direccion},
            cantidad_estimada = ${form.cantidad},
            entrega = ${form.entrega},
            estado = ${form.estado},
            materiales = ${form.materiales},
            observaciones = ${form.observaciones}
          WHERE id = ${editandoId};
        `;
        setMensaje("Cotización actualizada correctamente.");
      } else {
        await sql`
          INSERT INTO cotizaciones_obra (
            codigo_seguimiento,
            nombre_cliente,
            telefono,
            correo,
            direccion,
            cantidad_estimada,
            entrega,
            estado,
            materiales,
            observaciones,
            id_usuario
          ) VALUES (
            ${form.codigo},
            ${form.nombre},
            ${form.telefono},
            ${form.correo},
            ${form.direccion},
            ${form.cantidad},
            ${form.entrega},
            ${form.estado},
            ${form.materiales},
            ${form.observaciones},
            ${usuario?.id || null}
          );
        `;
        setMensaje("Cotización registrada correctamente.");
      }
      setModalAbierto(false);
      cargarCotizaciones();
    } catch (error) {
      console.error("Error guardando:", error);
      alert("Error al guardar: " + error.message);
    }
  };

  const eliminarCotizacion = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta cotización?")) return;
    try {
      await sql`DELETE FROM cotizaciones_obra WHERE id = ${id};`;
      setMensaje("Cotización eliminada.");
      cargarCotizaciones();
    } catch (error) {
      alert("Error al eliminar: " + error.message);
    }
  };

  const nombreMostrar = usuario?.nombre || usuario?.correo || "Usuario";

  const obtenerClaseBadge = (estado) => {
    const est = normalizarEstado(estado);
    if (est === "en proceso") return "badge-estado proceso";
    if (est === "finalizado") return "badge-estado finalizado";
    if (est === "cancelado") return "badge-estado cancelado";
    return "badge-estado";
  };

  return (
    <div className="panel-admin">
      <header className="encabezado-panel">
        <div className="logo">
          <div className="logo-icono">C</div>
          <div>
            <h1>
              Constru<em>Max</em> Perú
            </h1>
            <p>Sistema de gestión de cotizaciones</p>
          </div>
        </div>

        <div className="usuario-panel">
          <div className="avatar" aria-hidden="true">
            {nombreMostrar[0]?.toUpperCase() || "👤"}
          </div>

          <div className="informacion-usuario">
            <span className="etiqueta-usuario">
              <i className="punto-vivo"></i> Sesión activa
            </span>
            <span className="nombre-usuario-panel">{nombreMostrar}</span>
            <span className="rol-usuario-panel">
              {usuario?.rol || "Administrador"}
            </span>
          </div>

          <button id="btn-cerrar-sesion" type="button" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="contenedor-panel">
        <section className="bienvenida-panel">
          <div className="forma forma-1"></div>
          <div className="forma forma-2"></div>

          <div className="bienvenida-texto">
            <span className="etiqueta-seccion">ADMINISTRACIÓN Y CONTROL</span>
            <h2>
              Panel de <em>administración</em>
            </h2>
            <p>
              Bienvenido al sistema de gestión de ConstruMax Perú. Desde este
              espacio puedes administrar, consultar, actualizar y dar
              seguimiento a las cotizaciones registradas por nuestros clientes.
            </p>
          </div>

          <div className="bienvenida-accion">
            <div className="adorno" aria-hidden="true">
              <span>📋</span>
              <span>🧱</span>
              <span>📊</span>
              <span>🚚</span>
            </div>
            <button
              className="btn-principal"
              type="button"
              onClick={abrirNuevo}
            >
              + Nueva cotización
            </button>
            <p>
              Registra una nueva solicitud de cotización directamente desde el
              panel.
            </p>
          </div>
        </section>

        {mensaje && <div className="mensaje">{mensaje}</div>}

        <section className="seccion-estadisticas">
          <div className="encabezado-seccion">
            <div>
              <span className="etiqueta-seccion">RESUMEN GENERAL</span>
              <h2>Estado de las cotizaciones</h2>
            </div>
          </div>

          <div className="estadisticas">
            <div className="tarjeta-estadistica t-total">
              <div className="estadistica-icono">📦</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">TOTAL</span>
                <h3>{total}</h3>
                <p>Cotizaciones registradas</p>
              </div>
            </div>

            <div className="tarjeta-estadistica t-registradas">
              <div className="estadistica-icono">🆕</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">REGISTRADAS</span>
                <h3>{registradas}</h3>
                <p>Solicitudes nuevas</p>
              </div>
            </div>

            <div className="tarjeta-estadistica t-proceso">
              <div className="estadistica-icono">⚙️</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">EN PROCESO</span>
                <h3>{enProceso}</h3>
                <p>Cotizaciones en atención</p>
              </div>
            </div>

            <div className="tarjeta-estadistica t-finalizadas">
              <div className="estadistica-icono">✅</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">FINALIZADAS</span>
                <h3>{finalizadas}</h3>
                <p>Solicitudes completadas</p>
              </div>
            </div>
          </div>
        </section>

        <section className="filtros-panel">
          <div className="filtros-introduccion">
            <span className="etiqueta-seccion">BÚSQUEDA Y FILTRADO</span>
            <h2>Buscar cotizaciones</h2>
          </div>

          <div className="campos-filtros">
            <div className="campo-filtro">
              <label htmlFor="buscar-cotizacion">Buscar cotización</label>
              <div className="caja">
                <span className="icono">🔍</span>
                <input
                  type="text"
                  id="buscar-cotizacion"
                  placeholder="Código, cliente o correo..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="campo-filtro">
              <label htmlFor="filtro-estado">Filtrar por estado</label>
              <div className="caja">
                <span className="icono">🏷️</span>
                <select
                  id="filtro-estado"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="">Todos los estados</option>
                  <option value="registrado">Registrado</option>
                  <option value="en proceso">En proceso</option>
                  <option value="finalizado">Finalizado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="tabla-panel">
          <div className="titulo-tabla">
            <div>
              <span className="etiqueta-seccion">REGISTROS DEL SISTEMA</span>
              <h2>Cotizaciones registradas</h2>
            </div>

            <div className="accion-tabla">
              <button
                className="btn-secundario"
                type="button"
                onClick={cargarCotizaciones}
              >
                ↻ Actualizar
              </button>
            </div>
          </div>

          <div className="tabla-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Código</th>
                  <th>Cliente</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Materiales</th>
                  <th>Cantidad</th>
                  <th>Entrega</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan="11" className="cargando">
                      Cargando cotizaciones...
                    </td>
                  </tr>
                ) : cotizacionesFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="cargando">
                      No se encontraron cotizaciones.
                    </td>
                  </tr>
                ) : (
                  cotizacionesFiltradas.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.codigo_seguimiento}</td>
                      <td>{c.nombre_cliente}</td>
                      <td>{c.telefono}</td>
                      <td>{c.correo}</td>
                      <td>{c.materiales}</td>
                      <td>{c.cantidad_estimada}</td>
                      <td>{c.entrega}</td>
                      <td>
                        <span className={obtenerClaseBadge(c.estado)}>
                          {c.estado || "registrado"}
                        </span>
                      </td>
                      <td>
                        {c.fecha_registro
                          ? new Date(c.fecha_registro).toLocaleDateString(
                              "es-PE"
                            )
                          : "-"}
                      </td>
                      <td className="celda-acciones">
                        <button
                          type="button"
                          className="btn-editar"
                          title="Editar"
                          onClick={() => abrirEditar(c)}
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          className="btn-eliminar"
                          title="Eliminar"
                          onClick={() => eliminarCotizacion(c.id)}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {modalAbierto && (
        <div className="modal">
          <div className="modal-contenido">
            <div className="modal-cabecera">
              <div>
                <span className="etiqueta-seccion">GESTIÓN DE COTIZACIÓN</span>
                <h2>{editandoId ? "Editar cotización" : "Nueva cotización"}</h2>
              </div>
              <button
                className="btn-cerrar"
                type="button"
                onClick={() => setModalAbierto(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarCotizacion}>
              <div className="form-grid">
                <div className="campo">
                  <label>Código de seguimiento</label>
                  <input
                    type="text"
                    value={form.codigo}
                    onChange={(e) =>
                      setForm({ ...form, codigo: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo">
                  <label>Nombre del cliente</label>
                  <input
                    type="text"
                    value={form.nombre}
                    onChange={(e) =>
                      setForm({ ...form, nombre: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={form.telefono}
                    onChange={(e) =>
                      setForm({ ...form, telefono: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo">
                  <label>Correo electrónico</label>
                  <input
                    type="email"
                    value={form.correo}
                    onChange={(e) =>
                      setForm({ ...form, correo: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo campo-completo">
                  <label>Dirección del proyecto</label>
                  <input
                    type="text"
                    value={form.direccion}
                    onChange={(e) =>
                      setForm({ ...form, direccion: e.target.value })
                    }
                  />
                </div>

                <div className="campo">
                  <label>Cantidad estimada</label>
                  <input
                    type="text"
                    value={form.cantidad}
                    onChange={(e) =>
                      setForm({ ...form, cantidad: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo">
                  <label>Tipo de entrega</label>
                  <select
                    value={form.entrega}
                    onChange={(e) =>
                      setForm({ ...form, entrega: e.target.value })
                    }
                    required
                  >
                    <option value="">Seleccionar tipo de entrega</option>
                    <option value="tienda">Recojo en tienda</option>
                    <option value="delivery">Delivery</option>
                  </select>
                </div>

                <div className="campo">
                  <label>Estado de la cotización</label>
                  <select
                    value={form.estado}
                    onChange={(e) =>
                      setForm({ ...form, estado: e.target.value })
                    }
                    required
                  >
                    <option value="registrado">Registrado</option>
                    <option value="en proceso">En proceso</option>
                    <option value="finalizado">Finalizado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>

                <div className="campo campo-completo">
                  <label>Materiales solicitados</label>
                  <textarea
                    rows="3"
                    value={form.materiales}
                    onChange={(e) =>
                      setForm({ ...form, materiales: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo campo-completo">
                  <label>Observaciones adicionales</label>
                  <textarea
                    rows="3"
                    value={form.observaciones}
                    onChange={(e) =>
                      setForm({ ...form, observaciones: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="acciones-formulario">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() => setModalAbierto(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-principal">
                  Guardar cotización
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Panel;