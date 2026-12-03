import { useState, useEffect } from "react";
import { sql } from "../db";
import "../styles/cotizacion.css";

const CLAVE_CARRITO = "construmax_carrito";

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

  // 1. Exigir sesión y cargar carrito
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

  // 2. Guardar cotización en Neon y pasar a Pago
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

    try {
      const resultado = await sql`
        INSERT INTO cotizaciones_obra
        (
          codigo_seguimiento,
          nombre_cliente,
          materiales,
          cantidad_estimada,
          telefono,
          correo,
          direccion,
          entrega,
          observaciones,
          id_usuario
        )
        VALUES
        (
          ${codigo},
          ${form.nombre.trim()},
          ${materiales},
          ${form.cantidadEstimada.trim()},
          ${form.telefono.trim()},
          ${form.correo.trim().toLowerCase()},
          ${form.direccion.trim()},
          ${form.entrega},
          ${form.observaciones.trim()},
          ${usuario.id}
        )
        RETURNING
          id,
          codigo_seguimiento,
          nombre_cliente,
          materiales,
          cantidad_estimada,
          telefono,
          correo,
          direccion,
          entrega,
          observaciones,
          estado,
          fecha_registro,
          id_usuario;
      `;

      const cotizacionGuardada = resultado[0];

      // Guardar código para el módulo de pago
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
        "No se pudo guardar la cotización.\n\nVerifica la conexión con Neon: " +
          error.message
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section id="cotizacion" className="pagina-seccion">
      <h2>Solicitud de cotización</h2>
      <p>
        Revisa los productos seleccionados y completa tus datos para generar tu
        cotización.
      </p>

      <div className="contenedor-cotizacion">
        {/* LISTA DE PRODUCTOS DEL CARRITO */}
        <div className="resumen-productos">
          <h3>Productos seleccionados</h3>

          <div id="lista-productos-cotizacion">
            {carrito.length === 0 ? (
              <div className="mensaje-carrito-vacio">
                <h3>No hay productos seleccionados</h3>
                <p>
                  Regresa al catálogo y agrega los productos que deseas cotizar.
                </p>
                <a href="#catalogo">Ir al catálogo</a>
              </div>
            ) : (
              carrito.map((producto, idx) => {
                const precio = Number(producto.precio);
                const cantidad = Number(producto.cantidad);
                const subtotal = precio * cantidad;

                return (
                  <div className="producto-cotizacion" key={producto.codigo || idx}>
                    <div className="datos-producto-cotizacion">
                      <h4>{producto.nombre}</h4>
                      <p>Código: {producto.codigo}</p>
                      <p>Precio unitario: {formatoPrecio(precio)}</p>
                      <p>
                        Cantidad: <strong>{cantidad}</strong>
                      </p>
                    </div>

                    <div className="subtotal-producto">
                      <span>Subtotal</span>
                      <strong>{formatoPrecio(subtotal)}</strong>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="total-cotizacion-box">
            <span>Total estimado:</span>
            <strong id="total-cotizacion">{formatoPrecio(total)}</strong>
          </div>
        </div>

        {/* FORMULARIO DE DATOS DEL CLIENTE */}
        <div className="formulario-contenedor">
          <form onSubmit={manejarSubmit}>
            <label htmlFor="nombre">Nombre completo</label>
            <input
              type="text"
              id="nombre"
              placeholder="Ingresa tu nombre completo"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
            />

            <label htmlFor="telefono">Teléfono</label>
            <input
              type="text"
              id="telefono"
              placeholder="Ingresa tu teléfono"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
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

            <label htmlFor="direccion">Dirección del proyecto</label>
            <input
              type="text"
              id="direccion"
              placeholder="Ingresa tu dirección"
              value={form.direccion}
              onChange={(e) =>
                setForm({ ...form, direccion: e.target.value })
              }
              required
            />

            <label htmlFor="cantidad-estimada">Cantidad estimada</label>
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

            <label htmlFor="entrega">Tipo de entrega</label>
            <select
              id="entrega"
              value={form.entrega}
              onChange={(e) => setForm({ ...form, entrega: e.target.value })}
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
              placeholder="Detalles adicionales de tu pedido (opcional)"
              value={form.observaciones}
              onChange={(e) =>
                setForm({ ...form, observaciones: e.target.value })
              }
            />

            <button
              type="submit"
              className="btn-principal"
              disabled={guardando}
            >
              {guardando ? "Guardando cotización..." : "Continuar al pago"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Cotizacion;