import { useState, useEffect } from "react";
import "../styles/cotizacion.css";

const CLAVE_CARRITO = "construmax_carrito";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function Cotizacion() {
  const [usuario, setUsuario] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [guardando, setGuardando] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    correo: "",
    direccion: "",
    cantidadEstimada: "",
    entrega: "",
    observaciones: "",
  });

  useEffect(() => {
    const sesion =
      sessionStorage.getItem("usuario") || localStorage.getItem("usuario");

    if (!sesion) {
      alert("Debes iniciar sesión para realizar una cotización.");
      window.location.hash = "#login";
      return;
    }

    const userObj = JSON.parse(sesion);
    setUsuario(userObj);
    setForm((prev) => ({
      ...prev,
      nombre: userObj.nombre || "",
      correo: userObj.correo || "",
    }));

    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
      const validos = guardado.filter(
        (p) =>
          p &&
          p.nombre &&
          p.codigo &&
          Number.isFinite(Number(p.precio)) &&
          Number(p.cantidad) > 0
      );
      setCarrito(validos);

      const totalUnidades = validos.reduce(
        (acc, p) => acc + Number(p.cantidad),
        0
      );
      if (totalUnidades > 0) {
        setForm((prev) => ({
          ...prev,
          cantidadEstimada: `${totalUnidades} unidades`,
        }));
      }
    } catch (error) {
      console.error("Error al leer el carrito:", error);
      setCarrito([]);
    }
  }, []);

  const guardarCarrito = (nuevoCarrito) => {
    setCarrito(nuevoCarrito);
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(nuevoCarrito));
    const totalUnidades = nuevoCarrito.reduce(
      (acc, p) => acc + Number(p.cantidad),
      0
    );
    setForm((prev) => ({
      ...prev,
      cantidadEstimada: totalUnidades > 0 ? `${totalUnidades} unidades` : "",
    }));
  };

  const cambiarCantidad = (codigo, delta) => {
    const actualizado = carrito
      .map((item) =>
        item.codigo === codigo
          ? { ...item, cantidad: Number(item.cantidad) + delta }
          : item
      )
      .filter((item) => item.cantidad > 0);
    guardarCarrito(actualizado);
  };

  const eliminarProducto = (codigo) => {
    const actualizado = carrito.filter((item) => item.codigo !== codigo);
    guardarCarrito(actualizado);
  };

  const limpiarFormulario = () => {
    setForm((prev) => ({
      ...prev,
      telefono: "",
      direccion: "",
      entrega: "",
      observaciones: "",
    }));
  };

  const formatoPrecio = (valor) => {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return "S/ 0.00";
    return `S/ ${numero.toFixed(2)}`;
  };

  const total = carrito.reduce(
    (acc, prod) => acc + Number(prod.precio) * Number(prod.cantidad),
    0
  );

  const generarCodigoSeguimiento = () => {
    const numero = Date.now().toString().slice(-8);
    return `COD-${numero}`;
  };

  const obtenerMaterialesTexto = () => {
    return carrito
      .map((p) => `${p.nombre} (${p.codigo}) x ${p.cantidad}`)
      .join(", ");
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();

    if (carrito.length === 0) {
      alert(
        "No tienes productos seleccionados. Regresa al catálogo y agrega al menos un producto."
      );
      return;
    }

    if (!usuario) {
      alert("No hay una sesión iniciada.");
      window.location.hash = "#login";
      return;
    }

    setGuardando(true);
    const codigo = generarCodigoSeguimiento();
    const materiales = obtenerMaterialesTexto();
    const idUsuarioValido = Number.isFinite(Number(usuario.id))
      ? Number(usuario.id)
      : null;

    try {
      const respuesta = await fetch(`${API_URL}/api/cotizaciones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          codigo_seguimiento: codigo,
          nombre_cliente: form.nombre.trim(),
          materiales,
          cantidad_estimada: form.cantidadEstimada.trim(),
          telefono: form.telefono.trim(),
          correo: form.correo.trim().toLowerCase(),
          direccion: form.direccion.trim(),
          entrega: form.entrega,
          observaciones: form.observaciones.trim(),
          id_usuario: idUsuarioValido,
        }),
      });

      const cotizacionGuardada = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          cotizacionGuardada.error || "No se pudo guardar la cotización"
        );
      }

      sessionStorage.setItem(
        "codigo_cotizacion",
        cotizacionGuardada.codigo_seguimiento
      );

      alert(
        "¡Cotización registrada correctamente!\n\nCódigo de seguimiento: " +
          cotizacionGuardada.codigo_seguimiento
      );

      window.location.hash = "#pago";
    } catch (error) {
      console.error("Error al guardar la cotización:", error);
      alert(
        "No se pudo guardar la cotización.\n\nVerifica que el backend en Node esté corriendo y conectado a Neon: " +
          error.message
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="pagina-cotizacion">
      {/* HERO SUPERIOR DE COTIZACIÓN */}
      <section className="titulo">
        <span className="forma forma-1"></span>
        <span className="forma forma-2"></span>

        <div className="titulo-texto">
          <span className="etiqueta">COTIZACIÓN EN LÍNEA</span>
          <h2>
            Solicitud de <em>cotización</em>
          </h2>
          <p>
            Revisa los productos seleccionados, completa tus datos y genera tu
            código de seguimiento para continuar con el pago.
          </p>
        </div>

        <div className="titulo-adorno">
          <span>🧱</span>
          <span>🧮</span>
          <span>📋</span>
          <span>🚚</span>
        </div>
      </section>

      {/* PASOS DEL PROCESO */}
      <div className="pasos-proceso">
        <a href="#catalogo" className="pp hecho">
          <span>✓</span>
          <b>Catálogo</b>
        </a>
        <div className="pp-linea llena"></div>
        <div className="pp actual">
          <span>2</span>
          <b>Cotización</b>
        </div>
        <div className="pp-linea"></div>
        <div className="pp">
          <span>3</span>
          <b>Pago</b>
        </div>
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <section id="cotizacion" className="contenedor-cotizacion">
        {/* COLUMNA IZQUIERDA: FORMULARIO + PRODUCTOS */}
        <div className="formulario">
          <h3>Completa los datos de tu proyecto</h3>
          <p className="descripcion-formulario">
            Verifica tus productos seleccionados y registra la información de
            contacto y entrega.
          </p>

          {/* RESUMEN DE PRODUCTOS */}
          <div id="resumen-productos-cotizacion">
            <div className="titulo-resumen">
              <span>🛒</span>
              <div>
                <h3>Productos seleccionados</h3>
                <p>Puedes ajustar las cantidades antes de enviar</p>
              </div>
            </div>

            <div id="lista-productos-cotizacion">
              {carrito.map((producto, idx) => {
                const precio = Number(producto.precio);
                const cantidad = Number(producto.cantidad);
                const subtotal = precio * cantidad;

                return (
                  <div
                    className="item-cotizacion"
                    key={producto.codigo || idx}
                  >
                    <div className="item-info">
                      <h4>{producto.nombre}</h4>
                      <p>
                        Código: <strong>{producto.codigo}</strong> · Precio
                        unit.: {formatoPrecio(precio)}
                      </p>
                    </div>

                    <div className="item-controles">
                      <div className="cantidad-control">
                        <button
                          type="button"
                          className="btn-cant"
                          onClick={() => cambiarCantidad(producto.codigo, -1)}
                        >
                          −
                        </button>
                        <span className="cant-valor">{cantidad}</span>
                        <button
                          type="button"
                          className="btn-cant"
                          onClick={() => cambiarCantidad(producto.codigo, 1)}
                        >
                          +
                        </button>
                      </div>

                      <div className="item-subtotal">
                        <span>Subtotal</span>
                        <strong>{formatoPrecio(subtotal)}</strong>
                      </div>

                      <button
                        type="button"
                        className="btn-eliminar-item"
                        onClick={() => eliminarProducto(producto.codigo)}
                        title="Quitar producto"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {carrito.length === 0 && (
              <div style={{ textAlign: "center", marginTop: "12px" }}>
                <a href="#catalogo" className="btn-volver-catalogo">
                  ← Ir al catálogo para agregar productos
                </a>
              </div>
            )}

            <div className="subtotal-cotizacion">
              <span>Total estimado:</span>
              <strong id="total-cotizacion">{formatoPrecio(total)}</strong>
            </div>
          </div>

          {/* FORMULARIO */}
          <form onSubmit={manejarSubmit}>
            <div className="fila">
              <div className="campo" style={{ "--i": 1 }}>
                <label htmlFor="nombre">Nombre completo</label>
                <div className="caja">
                  <span className="icono"></span>
                  <input
                    type="text"
                    id="nombre"
                    placeholder="Ingresa tu nombre completo"
                    value={form.nombre}
                    onChange={(e) =>
                      setForm({ ...form, nombre: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="campo" style={{ "--i": 2 }}>
                <label htmlFor="telefono">Teléfono</label>
                <div className="caja">
                  <span className="icono"></span>
                  <input
                    type="text"
                    id="telefono"
                    placeholder="Ej. 987 654 321"
                    value={form.telefono}
                    onChange={(e) =>
                      setForm({ ...form, telefono: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            </div>

            <div className="fila">
              <div className="campo" style={{ "--i": 3 }}>
                <label htmlFor="correo">Correo electrónico</label>
                <div className="caja">
                  <span className="icono"></span>
                  <input
                    type="email"
                    id="correo"
                    placeholder="correo@ejemplo.com"
                    value={form.correo}
                    onChange={(e) =>
                      setForm({ ...form, correo: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="campo" style={{ "--i": 4 }}>
                <label htmlFor="cantidad-estimada">Cantidad estimada</label>
                <div className="caja">
                  <span className="icono"></span>
                  <input
                    type="text"
                    id="cantidad-estimada"
                    placeholder="Ej. 50 bolsas / 20 varillas"
                    value={form.cantidadEstimada}
                    onChange={(e) =>
                      setForm({ ...form, cantidadEstimada: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            </div>

            <div className="fila">
              <div className="campo" style={{ "--i": 5 }}>
                <label htmlFor="direccion">Dirección del proyecto</label>
                <div className="caja">
                  <span className="icono"></span>
                  <input
                    type="text"
                    id="direccion"
                    placeholder="Av. / Jr. / Distrito de entrega"
                    value={form.direccion}
                    onChange={(e) =>
                      setForm({ ...form, direccion: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="campo" style={{ "--i": 6 }}>
                <label htmlFor="entrega">Tipo de entrega</label>
                <div className="caja">
                  <span className="icono"></span>
                  <select
                    id="entrega"
                    value={form.entrega}
                    onChange={(e) =>
                      setForm({ ...form, entrega: e.target.value })
                    }
                    required
                  >
                    <option value="">Selecciona el tipo de entrega</option>
                    <option value="tienda">Recojo en tienda</option>
                    <option value="delivery">Delivery</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="campo" style={{ "--i": 7 }}>
              <label htmlFor="observaciones">Observaciones adicionales</label>
              <div className="caja caja-texto">
                <span className="icono"></span>
                <textarea
                  id="observaciones"
                  rows="3"
                  placeholder="Detalles adicionales de tu pedido (opcional)"
                  value={form.observaciones}
                  onChange={(e) =>
                    setForm({ ...form, observaciones: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="botones">
              <button
                type="submit"
                className="btn-principal"
                disabled={guardando}
              >
                {guardando ? "Guardando cotización..." : "Continuar al pago"}
              </button>
              <button
                type="button"
                className="limpiar"
                onClick={limpiarFormulario}
              >
                Limpiar datos
              </button>
            </div>
          </form>
        </div>

        {/* COLUMNA DERECHA: PANEL LATERAL */}
        <aside className="resumen">
          <span className="aro aro-1"></span>
          <span className="aro aro-2"></span>

          <div className="resumen-superior">
            <span className="pequeno-titulo">CONSTRUMAX PERÚ</span>
            <div className="resumen-icono"></div>
          </div>

          <h3>Beneficios de cotizar con nosotros</h3>

          <div className="beneficio">
            <strong>Precios competitivos</strong>
            <p>
              Cotizaciones ajustadas al volumen y necesidades de tu obra o
              remodelación.
            </p>
          </div>

          <div className="beneficio">
            <strong>Seguimiento en tiempo real</strong>
            <p>
              Recibirás un código único para consultar o actualizar tu solicitud
              cuando lo necesites.
            </p>
          </div>

          <div className="beneficio">
            <strong>Entrega flexible</strong>
            <p>
              Elige entre recojo inmediato en tienda o envío directo a tu
              proyecto.
            </p>
          </div>

          <div className="contacto">
            <h4>¿Necesitas ayuda?</h4>
            <p>
              <strong>Teléfono:</strong> (01) 480-2590 / 987 654 321
            </p>
            <p>
              <strong>Correo:</strong> ventas@construmaxperu.com
            </p>
            <p>
              <strong>Horario:</strong> Lun - Sáb de 8:00 a.m. a 6:00 p.m.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default Cotizacion;