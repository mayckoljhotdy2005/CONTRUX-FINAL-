import { useState, useEffect } from "react";
import "../styles/pago.css";

const CLAVE_CARRITO = "construmax_carrito";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const INFO_METODOS = {
  transferencia: {
    icono: "",
    titulo: "Transferencia Bancaria (BCP / Interbank)",
    descripcion:
      "Realiza la transferencia por el monto total y registra el número de operación.",
    etiquetaDato: "Cuenta Corriente BCP Soles:",
    dato: "191-25489630-0-45",
  },
  yape: {
    icono: "",
    titulo: "Pago rápido con Yape",
    descripcion:
      "Yapea el monto exacto a nombre de ConstruMax Perú S.A.C. e ingresa el código de operación.",
    etiquetaDato: "Número Yape:",
    dato: "987 654 321",
  },
  plin: {
    icono: "",
    titulo: "Pago rápido con Plin",
    descripcion:
      "Transfiere al instante desde Plin a nombre de ConstruMax Perú S.A.C.",
    etiquetaDato: "Número Plin:",
    dato: "987 654 321",
  },
  tarjeta: {
    icono: "",
    titulo: "Pago con Tarjeta / POS Virtual",
    descripcion:
      "Ingresa el código de autorización generado por tu comprobante de pago.",
    etiquetaDato: "Código de comercio:",
    dato: "CMX-PERU-2026",
  },
};

function Pago() {
  const [carrito, setCarrito] = useState([]);
  const [codigoCotizacion, setCodigoCotizacion] = useState("");
  const [procesando, setProcesando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [modalExito, setModalExito] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    metodo: "transferencia",
    referencia: "",
  });

  useEffect(() => {
    const sesion =
      sessionStorage.getItem("usuario") || localStorage.getItem("usuario");
    if (sesion) {
      const userObj = JSON.parse(sesion);
      setForm((prev) => ({
        ...prev,
        nombre: userObj.nombre || "",
        correo: userObj.correo || "",
      }));
    }

    const codigoGuardado = sessionStorage.getItem("codigo_cotizacion") || "";
    setCodigoCotizacion(codigoGuardado);

    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
      const validos = guardado.filter(
        (producto) =>
          producto &&
          producto.nombre &&
          producto.codigo &&
          Number.isFinite(Number(producto.precio)) &&
          Number(producto.cantidad) > 0
      );
      setCarrito(validos);
    } catch (error) {
      console.error("Error al leer el carrito:", error);
      setCarrito([]);
    }
  }, []);

  const formatoPrecio = (valor) => {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return "S/ 0.00";
    return `S/ ${numero.toFixed(2)}`;
  };

  const subtotalGeneral = carrito.reduce(
    (acc, prod) => acc + Number(prod.precio) * Number(prod.cantidad),
    0
  );
  const delivery = 0;
  const total = subtotalGeneral + delivery;

  const camposCompletos = [
    form.nombre.trim(),
    form.correo.trim(),
    form.telefono.trim(),
    form.metodo,
    form.referencia.trim(),
  ].filter(Boolean).length;
  const porcentajeProgreso = Math.round((camposCompletos / 5) * 100);

  const copiarDato = () => {
    const info = INFO_METODOS[form.metodo];
    if (!info) return;
    navigator.clipboard?.writeText(info.dato);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1800);
  };

  const limpiarFormulario = () => {
    setForm((prev) => ({
      ...prev,
      telefono: "",
      referencia: "",
    }));
  };

  const confirmarPago = async (e) => {
    e.preventDefault();

    if (carrito.length === 0) {
      alert("No tienes productos seleccionados. Regresa al catálogo.");
      window.location.hash = "#catalogo";
      return;
    }

    setProcesando(true);

    try {
      const respuesta = await fetch(`${API_URL}/api/pagos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          codigo_cotizacion: codigoCotizacion || null,
          metodo: form.metodo,
          referencia: form.referencia.trim(),
          nombre: form.nombre.trim(),
          correo: form.correo.trim().toLowerCase(),
          telefono: form.telefono.trim(),
          monto: total,
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.error || "No se pudo registrar el pago");
      }

      const totalPagado = formatoPrecio(total);
      const codigoAsociado = codigoCotizacion;

      localStorage.removeItem(CLAVE_CARRITO);
      sessionStorage.removeItem("codigo_cotizacion");

      setModalExito({
        total: totalPagado,
        codigo: codigoAsociado,
        metodo: form.metodo.toUpperCase(),
        referencia: form.referencia.trim(),
      });
    } catch (error) {
      console.error("Error al confirmar pago:", error);
      alert(
        "Error al registrar el pago mediante el backend Node: " + error.message
      );
    } finally {
      setProcesando(false);
    }
  };

  const infoActual = INFO_METODOS[form.metodo];

  return (
    <div className="pagina-pago">
      {/* TÍTULO (HERO) */}
      <section className="titulo">
        <span className="forma forma-1"></span>
        <span className="forma forma-2"></span>

        <div className="titulo-texto">
          <span className="etiqueta">PASO FINAL</span>
          <h2>
            Confirmación de <em>pago</em>
          </h2>
          <p>
            Verifica el resumen de tu pedido, selecciona tu método de pago y
            registra el número de operación.
          </p>
        </div>

        <div className="titulo-adorno">
          <span>💳</span>
          <span>🧾</span>
          <span>✅</span>
          <span>🏗️</span>
        </div>
      </section>

      {/* PASOS DEL PROCESO */}
      <div className="pasos-proceso">
        <a href="#catalogo" className="pp hecho">
          <span>✓</span>
          <b>Catálogo</b>
        </a>
        <div className="pp-linea llena"></div>
        <a href="#cotizacion" className="pp hecho">
          <span>✓</span>
          <b>Cotización</b>
        </a>
        <div className="pp-linea llena"></div>
        <div className="pp actual">
          <span>3</span>
          <b>Pago</b>
        </div>
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <section id="pago" className="contenedor-pago">
        {/* COLUMNA IZQUIERDA: FORMULARIO */}
        <div className="formulario">
          <h3>Datos de pago</h3>
          <p className="descripcion-formulario">
            Completa los datos de tu operación para validar tu compra.
          </p>

          {codigoCotizacion && (
            <div className="alerta-cotizacion">
              <span></span>
              <div>
                <small>Cotización asociada</small>
                <strong>{codigoCotizacion}</strong>
              </div>
            </div>
          )}

          {/* Barra de progreso */}
          <div className="progreso-form">
            <div
              className="progreso-barra"
              style={{ width: `${porcentajeProgreso}%` }}
            ></div>
            <span>Completado: {porcentajeProgreso}%</span>
          </div>

          <form id="formulario-pago" onSubmit={confirmarPago}>
            <div className="fila">
              <div className="campo" style={{ "--i": 1 }}>
                <label htmlFor="nombre">Nombre completo</label>
                <div className="caja">
                  <span className="icono">👤</span>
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
            </div>

            <div className="fila">
              <div className="campo" style={{ "--i": 3 }}>
                <label htmlFor="telefono">Número de teléfono</label>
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

              <div className="campo" style={{ "--i": 4 }}>
                <label htmlFor="referencia">Número de operación</label>
                <div className="caja">
                  <span className="icono"></span>
                  <input
                    type="text"
                    id="referencia"
                    placeholder="Código o N° de operación"
                    value={form.referencia}
                    onChange={(e) =>
                      setForm({ ...form, referencia: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            </div>

            {/* Selección visual de método de pago */}
            <div className="campo" style={{ "--i": 5 }}>
              <label>Selecciona el método de pago</label>
              <div className="metodos">
                <button
                  type="button"
                  className="metodo"
                  aria-checked={form.metodo === "transferencia"}
                  onClick={() =>
                    setForm({ ...form, metodo: "transferencia" })
                  }
                >
                  <span className="metodo-icono"></span>
                  <strong>Transferencia</strong>
                  <small>BCP / Interbank</small>
                </button>

                <button
                  type="button"
                  className="metodo"
                  aria-checked={form.metodo === "yape"}
                  onClick={() => setForm({ ...form, metodo: "yape" })}
                >
                  <span className="metodo-icono"></span>
                  <strong>Yape</strong>
                  <small>Pago inmediato</small>
                </button>

                <button
                  type="button"
                  className="metodo"
                  aria-checked={form.metodo === "plin"}
                  onClick={() => setForm({ ...form, metodo: "plin" })}
                >
                  <span className="metodo-icono"></span>
                  <strong>Plin</strong>
                  <small>Transferencia móvil</small>
                </button>
              </div>
            </div>

            {/* Caja con datos de pago */}
            {infoActual && (
              <div className="instrucciones">
                <div className="instr-icono">{infoActual.icono}</div>
                <div className="instr-texto">
                  <h4>{infoActual.titulo}</h4>
                  <p>{infoActual.descripcion}</p>
                  <div className="instr-dato">
                    <span>{infoActual.etiquetaDato} </span>
                    <strong>{infoActual.dato}</strong>
                    <button
                      type="button"
                      className={`copiar ${copiado ? "copiado" : ""}`}
                      onClick={copiarDato}
                    >
                      {copiado ? "✓ Copiado" : "Copiar"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="botones">
              <button
                type="submit"
                className={`btn-principal ${procesando ? "cargando" : ""}`}
                disabled={procesando}
              >
                {procesando ? "Procesando pago..." : "Confirmar pago"}
              </button>
              <button
                type="button"
                className="limpiar"
                onClick={limpiarFormulario}
              >
                Limpiar
              </button>
            </div>

            <p className="seguro">
              Tus datos están protegidos y se vinculan automáticamente a tu
              cotización.
            </p>
          </form>
        </div>

        {/* COLUMNA DERECHA: PANEL LATERAL AZUL */}
        <aside className="resumen">
          <span className="aro aro-1"></span>
          <span className="aro aro-2"></span>

          <div className="resumen-superior">
            <span className="pequeno-titulo">RESUMEN DE COMPRA</span>
            <div className="resumen-icono"></div>
          </div>

          <h3>Productos seleccionados</h3>
          <p className="resumen-desc">
            Verifica los materiales incluidos antes de confirmar tu operación.
          </p>

          <div id="productos-pago" className="productos-pago">
            {carrito.length === 0 ? (
              <div className="vacio">
                <p>No hay productos seleccionados.</p>
                <a
                  href="#catalogo"
                  style={{
                    display: "inline-block",
                    marginTop: "10px",
                    padding: "8px 14px",
                    background: "#f5b700",
                    color: "#08233b",
                    borderRadius: "8px",
                    fontWeight: "700",
                  }}
                >
                  Ir al catálogo
                </a>
              </div>
            ) : (
              carrito.map((producto, idx) => {
                const precio = Number(producto.precio);
                const cantidad = Number(producto.cantidad);
                const subtotal = precio * cantidad;

                return (
                  <div
                    className="producto-pago"
                    key={producto.codigo || idx}
                    style={{ "--i": idx }}
                  >
                    <div className="pp-img"></div>
                    <div className="pp-info">
                      <strong>{producto.nombre}</strong>
                      <small>
                        {producto.codigo} · {cantidad} x {formatoPrecio(precio)}
                      </small>
                    </div>
                    <div className="pp-precio">{formatoPrecio(subtotal)}</div>
                  </div>
                );
              })
            )}
          </div>

          <div className="resumen-item">
            <span>Subtotal</span>
            <strong id="subtotal-pago">
              {formatoPrecio(subtotalGeneral)}
            </strong>
          </div>

          <div className="resumen-item">
            <span>Delivery</span>
            <strong id="delivery-pago">{formatoPrecio(delivery)}</strong>
          </div>

          <div className="total">
            <span>Total a pagar:</span>
            <strong id="total-pago">{formatoPrecio(total)}</strong>
          </div>

          <div className="beneficio">
            <strong>Validación rápida</strong>
            <p>
              Nuestro equipo verificará tu número de operación y actualizará el
              estado de tu pedido.
            </p>
          </div>

          <div className="contacto">
            <h4>Soporte de pagos</h4>
            <p>
              <strong>Teléfono:</strong> (01) 480-2590 / 987 654 321
            </p>
            <p>
              <strong>Correo:</strong> pagos@construmaxperu.com
            </p>
            <p>
              <strong>Atención:</strong> Lun - Sáb 8:00 a.m. - 6:00 p.m.
            </p>
          </div>
        </aside>
      </section>

      {/* MODAL DE ÉXITO */}
      {modalExito && (
        <div className="modal-exito">
          <div className="modal-caja">
            <div style={{ fontSize: "3.2rem" }}></div>
            <h3>¡Pago registrado!</h3>
            <p>
              Hemos recibido los datos de tu pago mediante{" "}
              <strong>{modalExito.metodo}</strong> (Op.{" "}
              <strong>{modalExito.referencia}</strong>).
            </p>
            {modalExito.codigo && (
              <p>
                Cotización actualizada: <strong>{modalExito.codigo}</strong>
              </p>
            )}
            <div className="modal-total">
              Total pagado: <strong>{modalExito.total}</strong>
            </div>
            <button
              type="button"
              className="btn-principal"
              onClick={() => {
                setModalExito(null);
                window.location.hash = "#inicio";
              }}
            >
              Volver al inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pago;