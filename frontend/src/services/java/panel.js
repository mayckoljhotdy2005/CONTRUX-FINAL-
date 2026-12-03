import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/panel.css";

function Panel() {
  const [usuario, setUsuario] = useState(null);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState({ texto: "", tipo: "" });

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  // Modal y Formulario
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [mensajeForm, setMensajeForm] = useState({ texto: "", tipo: "" });
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({
    codigo_seguimiento: "",
    nombre_cliente: "",
    telefono: "",
    correo: "",
    direccion: "",
    cantidad_estimada: "",
    entrega: "",
    estado: "registrado",
    materiales: "",
    observaciones: "",
  });

  // 1. Verificar sesión, cargar datos reales desde Neon y escuchar ESC
  useEffect(() => {
    const sesion = localStorage.getItem("usuario");
    if (!sesion) {
      window.location.hash = "#login";
      return;
    }

    const userObj = JSON.parse(sesion);
    const rol = String(userObj.rol || "").toLowerCase();

    if (!rol.includes("admin") && !rol.includes("empleado")) {
      alert("No tienes permisos para acceder al panel.");
      window.location.hash = "#cotizacion";
      return;
    }

    setUsuario(userObj);
    cargarCotizaciones();

    const manejarEsc = (e) => {
      if (e.key === "Escape") cerrarModal();
    };
    window.addEventListener("keydown", manejarEsc);
    return () => window.removeEventListener("keydown", manejarEsc);
  }, []);

  const mostrarMensaje = (texto, tipo = "") => {
    setMensaje({ texto, tipo });
    if (texto) {
      setTimeout(() => {
        setMensaje((prev) => (prev.texto === texto ? { texto: "", tipo: "" } : prev));
      }, 4000);
    }
  };

  // 2. Cargar cotizaciones reales de cotizaciones_obra
  const cargarCotizaciones = async () => {
    setCargando(true);
    try {
      const resultado = await sql`
        SELECT
          id,
          codigo_seguimiento,
          nombre_cliente,
          telefono,
          correo,
          direccion,
          materiales,
          cantidad_estimada,
          entrega,
          observaciones,
          estado,
          fecha_registro,
          id_usuario
        FROM cotizaciones_obra
        ORDER BY fecha_registro DESC;
      `;
      setCotizaciones(resultado);
    } catch (error) {
      console.error("Error al cargar cotizaciones:", error);
      mostrarMensaje("No se pudieron cargar las cotizaciones: " + error.message, "error");
    } finally {
      setCargando(false);
    }
  };

  // 3. Cerrar sesión
  const cerrarSesion = () => {
    if (!window.confirm("¿Deseas cerrar sesión?")) return;
    localStorage.removeItem("usuario");
    window.location.hash = "#login";
    window.location.reload();
  };

  // 4. Estadísticas
  const total = cotizaciones.length;
  const registradas = cotizaciones.filter(
    (c) => String(c.estado || "").toLowerCase().trim() === "registrado"
  ).length;
  const enProceso = cotizaciones.filter(
    (c) => String(c.estado || "").toLowerCase().trim() === "en proceso"
  ).length;
  const finalizadas = cotizaciones.filter(
    (c) => String(c.estado || "").toLowerCase().trim() === "finalizado"
  ).length;

  // 5. Filtrado
  const cotizacionesFiltradas = cotizaciones.filter((c) => {
    const texto = busqueda.toLowerCase().trim();
    const coincideBusqueda =
      !texto ||
      String(c.codigo_seguimiento || "").toLowerCase().includes(texto) ||
      String(c.nombre_cliente || "").toLowerCase().includes(texto) ||
      String(c.correo || "").toLowerCase().includes(texto);

    const coincideEstado =
      !filtroEstado ||
      String(c.estado || "").toLowerCase().trim() === filtroEstado.toLowerCase().trim();

    return coincideBusqueda && coincideEstado;
  });

  // 6. Modal Nuevo / Editar
  const abrirNuevo = () => {
    setEditandoId(null);
    setMensajeForm({ texto: "", tipo: "" });
    setForm({
      codigo_seguimiento: "COD-" + Math.floor(10000000 + Math.random() * 90000000),
      nombre_cliente: "",
      telefono: "",
      correo: "",
      direccion: "",
      cantidad_estimada: "",
      entrega: "",
      estado: "registrado",
      materiales: "",
      observaciones: "",
    });
    setModalAbierto(true);
  };

  const abrirEditar = (cot) => {
    setEditandoId(cot.id);
    setMensajeForm({ texto: "", tipo: "" });
    setForm({
      codigo_seguimiento: cot.codigo_seguimiento || "",
      nombre_cliente: cot.nombre_cliente || "",
      telefono: cot.telefono || "",
      correo: cot.correo || "",
      direccion: cot.direccion || "",
      cantidad_estimada: cot.cantidad_estimada || "",
      entrega: cot.entrega || "",
      estado: cot.estado || "registrado",
      materiales: cot.materiales || "",
      observaciones: cot.observaciones || "",
    });
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditandoId(null);
    setMensajeForm({ texto: "", tipo: "" });
  };

  // 7. Guardar (Crear o Actualizar en cotizaciones_obra)
  const guardarCotizacion = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensajeForm({ texto: "", tipo: "" });

    try {
      if (editandoId) {
        await sql`
          UPDATE cotizaciones_obra
          SET
            codigo_seguimiento = ${form.codigo_seguimiento.trim()},
            nombre_cliente = ${form.nombre_cliente.trim()},
            telefono = ${form.telefono.trim()},
            correo = ${form.correo.trim().toLowerCase()},
            direccion = ${form.direccion.trim()},
            materiales = ${form.materiales.trim()},
            cantidad_estimada = ${form.cantidad_estimada.trim()},
            entrega = ${form.entrega},
            observaciones = ${form.observaciones.trim()},
            estado = ${form.estado}
          WHERE id = ${editandoId}
        `;
        mostrarMensaje("Cotización actualizada correctamente.", "exito");
      } else {
        await sql`
          INSERT INTO cotizaciones_obra (
            codigo_seguimiento,
            nombre_cliente,
            telefono,
            correo,
            direccion,
            materiales,
            cantidad_estimada,
            entrega,
            observaciones,
            estado,
            id_usuario
          ) VALUES (
            ${form.codigo_seguimiento.trim()},
            ${form.nombre_cliente.trim()},
            ${form.telefono.trim()},
            ${form.correo.trim().toLowerCase()},
            ${form.direccion.trim()},
            ${form.materiales.trim()},
            ${form.cantidad_estimada.trim()},
            ${form.entrega},
            ${form.observaciones.trim()},
            ${form.estado},
            ${usuario?.id || null}
          )
        `;
        mostrarMensaje("Cotización creada correctamente.", "exito");
      }

      cerrarModal();
      await cargarCotizaciones();
    } catch (error) {
      console.error("Error al guardar:", error);
      setMensajeForm({
        texto: "No se pudo guardar la cotización: " + error.message,
        tipo: "error",
      });
    } finally {
      setGuardando(false);
    }
  };

  // 8. Eliminar cotización
  const eliminarCotizacion = async (cot) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar esta cotización?\n\nCódigo: ${cot.codigo_seguimiento}\nCliente: ${cot.nombre_cliente}\n\nEsta acción no se puede deshacer.`
    );
    if (!confirmar) return;

    try {
      await sql`DELETE FROM cotizaciones_obra WHERE id = ${cot.id}`;
      mostrarMensaje("Cotización eliminada correctamente.", "exito");
      await cargarCotizaciones();
    } catch (error) {
      console.error("Error al eliminar:", error);
      mostrarMensaje("No se pudo eliminar la cotización.", "error");
    }
  };

  const formatoFecha = (fecha) => {
    if (!fecha) return "-";
    const fechaObj = new Date(fecha);
    if (Number.isNaN(fechaObj.getTime())) return fecha;
    return fechaObj.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const claseEstado = (estado) => {
    const est = String(estado || "").toLowerCase().trim();
    if (est === "en proceso") return "badge-estado proceso";
    if (est === "finalizado") return "badge-estado finalizado";
    if (est === "cancelado") return "badge-estado cancelado";
    return "badge-estado registrado";
  };

  const nombreMostrar = usuario?.nombre || usuario?.correo || "Usuario";
  const esAdmin = String(usuario?.rol || "").toLowerCase().includes("admin");

  return (
    <div className="vista-panel">
      {/* ENCABEZADO DEL PANEL */}
      <header className="encabezado-panel">
        <div className="logo">
          <div className="logo-icono">C</div>
          <div>
            <h1>Constru<em>Max</em> Perú</h1>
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
            <span id="nombre-usuario">{nombreMostrar}</span>
            <span id="rol-usuario">{esAdmin ? "Administrador" : "Empleado"}</span>
          </div>

          <button id="btn-cerrar-sesion" type="button" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main className="contenedor-panel">
        {/* BIENVENIDA */}
        <section className="bienvenida-panel">
          <div className="forma forma-1"></div>
          <div className="forma forma-2"></div>

          <div className="bienvenida-texto">
            <span className="etiqueta-seccion">ADMINISTRACIÓN Y CONTROL</span>
            <h2>Panel de <em>administración</em></h2>
            <p>
              Bienvenido al sistema de gestión de ConstruMax Perú. Desde este espacio
              puedes administrar, consultar, actualizar y dar seguimiento a las cotizaciones
              registradas por nuestros clientes.
            </p>
            <p className="texto-secundario">
              Utiliza las herramientas disponibles para mantener actualizada la información
              y brindar una atención rápida y organizada.
            </p>
          </div>

          <div className="bienvenida-accion">
            <div className="adorno" aria-hidden="true">
              <span>📋</span><span>🧱</span><span>📊</span><span>🚚</span>
            </div>
            <button className="btn-principal" type="button" onClick={abrirNuevo}>
              + Nueva cotización
            </button>
            <p>Registra una nueva solicitud de cotización directamente desde el panel.</p>
          </div>
        </section>

        {/* MENSAJES */}
        <div className={`mensaje ${mensaje.tipo}`}>{mensaje.texto}</div>

        {/* ESTADÍSTICAS */}
        <section className="seccion-estadisticas">
          <div className="encabezado-seccion">
            <div>
              <span className="etiqueta-seccion">RESUMEN GENERAL</span>
              <h2>Estado de las cotizaciones</h2>
              <p>Consulta rápidamente el estado actual de todas las solicitudes registradas.</p>
            </div>
          </div>

          <div className="estadisticas">
            <div className="tarjeta-estadistica t-total">
              <div className="estadistica-icono">📦</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">TOTAL</span>
                <h3>{total}</h3>
                <p>Cotizaciones registradas</p>
                <small>Total de solicitudes almacenadas en el sistema.</small>
              </div>
            </div>

            <div className="tarjeta-estadistica t-registradas">
              <div className="estadistica-icono">🆕</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">REGISTRADAS</span>
                <h3>{registradas}</h3>
                <p>Solicitudes nuevas</p>
                <small>Cotizaciones pendientes de atención inicial.</small>
              </div>
            </div>

            <div className="tarjeta-estadistica t-proceso">
              <div className="estadistica-icono">⚙️</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">EN PROCESO</span>
                <h3>{enProceso}</h3>
                <p>Cotizaciones en atención</p>
                <small>Solicitudes que actualmente están siendo gestionadas.</small>
              </div>
            </div>

            <div className="tarjeta-estadistica t-finalizadas">
              <div className="estadistica-icono">✅</div>
              <div className="estadistica-contenido">
                <span className="estadistica-etiqueta">FINALIZADAS</span>
                <h3>{finalizadas}</h3>
                <p>Solicitudes completadas</p>
                <small>Cotizaciones que finalizaron correctamente.</small>
              </div>
            </div>
          </div>
        </section>

        {/* FILTROS */}
        <section className="filtros-panel">
          <div className="filtros-introduccion">
            <span className="etiqueta-seccion">BÚSQUEDA Y FILTRADO</span>
            <h2>Buscar cotizaciones</h2>
            <p>Utiliza los siguientes campos para encontrar rápidamente una cotización específica.</p>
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
              <small>Puedes buscar utilizando el código, nombre del cliente o correo electrónico.</small>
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
              <small>Selecciona un estado para mostrar únicamente las cotizaciones correspondientes.</small>
            </div>
          </div>
        </section>

        {/* TABLA */}
        <section className="tabla-panel">
          <div className="titulo-tabla">
            <div>
              <span className="etiqueta-seccion">REGISTROS DEL SISTEMA</span>
              <h2>Cotizaciones registradas</h2>
              <p>
                Consulta y administra todas las cotizaciones almacenadas en la base de datos
                de ConstruMax Perú.
              </p>
            </div>

            <div className="accion-tabla">
              <button className="btn-secundario" type="button" onClick={cargarCotizaciones}>
                ↻ Actualizar
              </button>
              <span>Mantén la información sincronizada con la base de datos.</span>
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
                      <td>
                        <strong>{c.codigo_seguimiento}</strong>
                      </td>
                      <td>{c.nombre_cliente}</td>
                      <td>{c.telefono || "-"}</td>
                      <td>{c.correo || "-"}</td>
                      <td>{c.materiales || "-"}</td>
                      <td>{c.cantidad_estimada || "-"}</td>
                      <td>{c.entrega || "-"}</td>
                      <td>
                        <span className={claseEstado(c.estado)}>
                          {c.estado || "registrado"}
                        </span>
                      </td>
                      <td>{formatoFecha(c.fecha_registro)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-editar"
                          onClick={() => abrirEditar(c)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn-eliminar"
                          onClick={() => eliminarCotizacion(c)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="informacion-tabla">
            <p>
              <strong>Información:</strong> Los registros mostrados corresponden a las cotizaciones
              almacenadas en la base de datos. Los administradores y empleados autorizados pueden
              gestionar su información según los permisos establecidos.
            </p>
          </div>
        </section>
      </main>

      {/* MODAL CREAR / EDITAR */}
      <div
        className={`modal ${modalAbierto ? "" : "oculto"}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrarModal();
        }}
      >
        <div className="modal-contenido">
          <div className="modal-cabecera">
            <div>
              <span className="etiqueta-seccion">GESTIÓN DE COTIZACIÓN</span>
              <h2>{editandoId ? "Editar cotización" : "Nueva cotización"}</h2>
              <p>Completa correctamente los datos solicitados para registrar o actualizar una cotización.</p>
            </div>
            <button className="btn-cerrar" type="button" onClick={cerrarModal}>
              ×
            </button>
          </div>

          <div className="ayuda-formulario">
            <p>
              Los campos marcados como obligatorios deben completarse antes de guardar la información.
            </p>
          </div>

          {mensajeForm.texto && (
            <div className={`mensaje ${mensajeForm.tipo}`}>{mensajeForm.texto}</div>
          )}

          <form onSubmit={guardarCotizacion}>
            <div className="form-grid">
              <div className="campo">
                <label>Código de seguimiento</label>
                <input
                  type="text"
                  placeholder="Ej. COD-12345678"
                  value={form.codigo_seguimiento}
                  onChange={(e) =>
                    setForm({ ...form, codigo_seguimiento: e.target.value })
                  }
                  required
                />
              </div>

              <div className="campo">
                <label>Nombre del cliente</label>
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={form.nombre_cliente}
                  onChange={(e) =>
                    setForm({ ...form, nombre_cliente: e.target.value })
                  }
                  required
                />
              </div>

              <div className="campo">
                <label>Teléfono</label>
                <input
                  type="text"
                  placeholder="Número de teléfono"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  required
                />
              </div>

              <div className="campo">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={form.correo}
                  onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  required
                />
              </div>

              <div className="campo campo-completo">
                <label>Dirección del proyecto</label>
                <input
                  type="text"
                  placeholder="Dirección donde se realizará el proyecto"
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
                  placeholder="Ej. 100 bolsas"
                  value={form.cantidad_estimada}
                  onChange={(e) =>
                    setForm({ ...form, cantidad_estimada: e.target.value })
                  }
                  required
                />
              </div>

              <div className="campo">
                <label>Tipo de entrega</label>
                <select
                  value={form.entrega}
                  onChange={(e) => setForm({ ...form, entrega: e.target.value })}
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
                  onChange={(e) => setForm({ ...form, estado: e.target.value })}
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
                  placeholder="Indica los materiales solicitados por el cliente"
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
                  placeholder="Agrega información adicional relacionada con la solicitud"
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
                onClick={cerrarModal}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-principal" disabled={guardando}>
                {guardando
                  ? editandoId
                    ? "Guardando cambios..."
                    : "Guardando..."
                  : editandoId
                  ? "Guardar cambios"
                  : "Guardar cotización"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Panel;