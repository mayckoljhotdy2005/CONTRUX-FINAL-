import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/pago.css";

const CLAVE_CARRITO = "construmax_carrito";

function Pago() {
  const [carrito, setCarrito] = useState([]);
  const [codigoCotizacion, setCodigoCotizacion] = useState("");
  const [procesando, setProcesando] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    metodo: "",
    referencia: "",
  });

  useEffect(() => {
    // Cargar datos del usuario si inició sesión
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

    // Recuperar el código de la cotización recién creada
    const codigoGuardado = sessionStorage.getItem("codigo_cotizacion") || "";
    setCodigoCotizacion(codigoGuardado);

    // Cargar y validar productos del carrito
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

  const confirmarPago = async (e) => {
    e.preventDefault();

    if (carrito.length === 0) {
      alert("No tienes productos seleccionados. Regresa al catálogo.");
      window.location.hash = "#catalogo";
      return;
    }

    setProcesando(true);

    try {
      // Si existe una cotización asociada, actualizar su estado y registrar el pago en Neon
      if (codigoCotizacion) {
        const notaPago = `Pago registrado (${form.metodo.toUpperCase()} - Op: ${form.referencia.trim()})`;
        await sql`
          UPDATE cotizaciones_obra
          SET
            estado = 'en proceso',
            observaciones = CASE
              WHEN observaciones IS NULL OR observaciones = '' THEN ${notaPago}
              ELSE observaciones || ' | ' || ${notaPago}
            END
          WHERE codigo_seguimiento = ${codigoCotizacion};
        `;
      }

      alert(
        "¡Pago registrado correctamente! Gracias por tu compra en ConstruMax Perú."
      );

      // Limpiar carrito y código temporal
      localStorage.removeItem(CLAVE_CARRITO);
      sessionStorage.removeItem("codigo_cotizacion");

      window.location.hash = "#catalogo";
    } catch (error) {
      console.error("Error al confirmar pago:", error);
      alert("Error al registrar el pago en la base de datos: " + error.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section id="pago" className="pagina-seccion">
      <h2>Confirmación de pago</h2>
      <p>
        Verifica el resumen de tus productos y registra los datos de tu
        operación.
      </p>

      {codigoCotizacion && (
        <div className="mensaje correcto">
          Cotización asociada: <strong>{codigoCotizacion}</strong>
        </div>
      )}

      <div className="contenedor-pago">
        {/* RESUMEN DE PRODUCTOS */}
        <div className="resumen-pago">
          <h3>Resumen del pedido</h3>

          <div id="productos-pago">
            {carrito.length === 0 ? (
              <div className="pago-vacio">
                <h4>No hay productos</h4>
                <p>
                  No tienes productos seleccionados para realizar el pago.
                </p>
                <a href="#catalogo">Ir al catálogo</a>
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
                  >
                    <div className="datos-producto-pago">
                      <h4>{producto.nombre}</h4>
                      <p>Código: {producto.codigo}</p>
                      <p>Precio: {formatoPrecio(precio)}</p>
                      <p>
                        Cantidad: <strong>{cantidad}</strong>
                      </p>
                    </div>

                    <div className="subtotal-producto-pago">
                      <span>Subtotal</span>
                      <strong>{formatoPrecio(subtotal)}</strong>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="totales-pago">
            <div>
              <span>Subtotal:</span>
              <strong id="subtotal-pago">
                {formatoPrecio(subtotalGeneral)}
              </strong>
            </div>
            <div>
              <span>Delivery:</span>
              <strong id="delivery-pago">{formatoPrecio(delivery)}</strong>
            </div>
            <div className="total-final">
              <span>Total a pagar:</span>
              <strong id="total-pago">{formatoPrecio(total)}</strong>
            </div>
          </div>
        </div>

        {/* FORMULARIO DE PAGO */}
        <div className="formulario-contenedor">
          <form id="formulario-pago" onSubmit={confirmarPago}>
            <label htmlFor="nombre">Nombre completo</label>
            <input
              type="text"
              id="nombre"
              placeholder="Ingresa tu nombre completo"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
            />

            <label htmlFor="correo">Correo electrónico</label>
            <input
              type="email"
              id="correo"
              placeholder="Ingresa tu correo electrónico"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              required
            />

            <label htmlFor="telefono">Número de teléfono</label>
            <input
              type="text"
              id="telefono"
              placeholder="Ingresa tu número de teléfono"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              required
            />

            <label htmlFor="metodo">Método de pago</label>
            <select
              id="metodo"
              value={form.metodo}
              onChange={(e) => setForm({ ...form, metodo: e.target.value })}
              required
            >
              <option value="">Selecciona un método de pago</option>
              <option value="transferencia">Transferencia bancaria</option>
              <option value="yape">Yape</option>
              <option value="plin">Plin</option>
              <option value="tarjeta">Tarjeta de crédito / débito</option>
            </select>

            <label htmlFor="referencia">Número de operación</label>
            <input
              type="text"
              id="referencia"
              placeholder="Ingresa el código o número de operación"
              value={form.referencia}
              onChange={(e) =>
                setForm({ ...form, referencia: e.target.value })
              }
              required
            />

            <button
              type="submit"
              className="btn-principal"
              disabled={procesando}
            >
              {procesando ? "Procesando pago..." : "Confirmar pago"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Pago;