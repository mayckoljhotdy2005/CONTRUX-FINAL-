import { useState, useEffect } from "react";
import "../styles/catalogo.css";

const CLAVE_CARRITO = "construmax_carrito";

function Catalogo() {
  const [filtro, setFiltro] = useState("todos");
  const [cantidades, setCantidades] = useState({});
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // Cargar carrito inicial desde localStorage (clave "construmax_carrito")
  const [carrito, setCarrito] = useState(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
      return Array.isArray(guardado)
        ? guardado.filter(
            (p) =>
              p &&
              p.nombre &&
              p.codigo &&
              Number.isFinite(Number(p.precio)) &&
              Number(p.cantidad) > 0
          )
        : [];
    } catch {
      return [];
    }
  });

  // Guardar automáticamente en localStorage cada vez que cambie el carrito
  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  }, [carrito]);

  const productos = [
    {
      nombre: "Cemento Portland Tipo I",
      precio: 32,
      anterior: 36,
      categoria: "materiales",
      descripcion:
        "Cemento de alta calidad recomendado para columnas, vigas, pisos, muros y diferentes trabajos de construcción.",
      codigo: "CM-001",
      presentacion: "Bolsa de 42.5 kg",
      descuento: 11,
      icono: "",
      imagen: "/imagenes/cemento.jpg",
    },
    {
      nombre: "Ladrillo King Kong",
      precio: 1.5,
      anterior: 1.8,
      categoria: "materiales",
      descripcion:
        "Ladrillo resistente y de excelente calidad, ideal para la construcción de muros y paredes.",
      codigo: "CM-002",
      presentacion: "Unidad",
      descuento: 17,
      icono: "",
      imagen: "/imagenes/ladrillo.jpg",
    },
    {
      nombre: "Arena Gruesa",
      precio: 13,
      anterior: 15,
      categoria: "materiales",
      descripcion:
        "Arena seleccionada de buena calidad para mezclas de concreto, cimientos, columnas y pisos.",
      codigo: "CM-003",
      presentacion: "Bolsa",
      descuento: 13,
      icono: "",
      imagen: "/imagenes/arena.jpg",
    },
    {
      nombre: "Fierro Corrugado",
      precio: 28,
      anterior: 31,
      categoria: "fierros",
      descripcion:
        "Fierro corrugado ideal para estructuras de concreto armado.",
      codigo: "CM-004",
      presentacion: "Unidad",
      descuento: 10,
      icono: "🔩",
      imagen: "/imagenes/fierro.jpg",
    },
    {
      nombre: "Pintura Látex",
      precio: 45,
      anterior: 50,
      categoria: "pinturas",
      descripcion:
        "Pintura de excelente acabado para paredes interiores y exteriores.",
      codigo: "CM-005",
      presentacion: "Galón",
      descuento: 11,
      icono: "",
      imagen: "/imagenes/pintura.jpg",
    },
    {
      nombre: "Taladro Eléctrico",
      precio: 180,
      anterior: 205,
      categoria: "herramientas",
      descripcion:
        "Herramienta eléctrica para trabajos de perforación y construcción.",
      codigo: "CM-006",
      presentacion: "Unidad",
      descuento: 12,
      icono: "🔧",
      imagen: "/imagenes/taladro.jpg",
    },
  ];

  const productosFiltrados =
    filtro === "todos"
      ? productos
      : productos.filter((p) => p.categoria === filtro);

  const cambiarCantidad = (codigo, valor) => {
    setCantidades({
      ...cantidades,
      [codigo]: Math.max(1, Number(valor) || 1),
    });
  };

  const agregarAlCarrito = (producto) => {
    const cantidad = cantidades[producto.codigo] || 1;

    setCarrito((actual) => {
      const existe = actual.find((p) => p.codigo === producto.codigo);

      if (existe) {
        return actual.map((p) =>
          p.codigo === producto.codigo
            ? { ...p, cantidad: p.cantidad + cantidad }
            : p
        );
      }

      return [...actual, { ...producto, cantidad }];
    });

    setCarritoAbierto(true);
  };

  const eliminarProducto = (codigo) => {
    setCarrito((actual) => actual.filter((p) => p.codigo !== codigo));
  };

  const cambiarCantidadCarrito = (codigo, valor) => {
    const cantidad = Math.max(1, Number(valor) || 1);

    setCarrito((actual) =>
      actual.map((p) => (p.codigo === codigo ? { ...p, cantidad } : p))
    );
  };

  const vaciarCarrito = () => {
    if (carrito.length === 0) return;
    if (window.confirm("¿Seguro que deseas vaciar el carrito?")) {
      setCarrito([]);
      localStorage.removeItem(CLAVE_CARRITO);
    }
  };

  const totalProductos = carrito.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  const totalPrecio = carrito.reduce(
    (total, producto) => total + producto.precio * producto.cantidad,
    0
  );

  return (
    <div className="pagina-catalogo">
      {/* CINTA DE OFERTAS */}
      <div className="cinta-ofertas">
        <div className="cinta-pista">
          <span>🔥 Cemento Portland -11%</span>
          <span>🧱 Ladrillo King Kong -17%</span>
          <span>🏗️ Arena Gruesa -13%</span>
          <span>🔩 Fierro Corrugado -10%</span>
          <span>🎨 Pintura Látex -11%</span>
          <span>🔧 Taladro Eléctrico -12%</span>
        </div>
      </div>

      {/* TÍTULO */}
      <section className="titulo">
        <div className="titulo-texto">
          <span className="etiqueta">CATÁLOGO</span>

          <h2>
            Nuestros <em>productos</em>
          </h2>

          <p>
            Encuentra materiales de construcción y herramientas de excelente
            calidad para tus proyectos.
          </p>

          <div className="titulo-datos">
            <div>
              <strong>6</strong>
              <span>Productos</span>
            </div>
            <div>
              <strong>4</strong>
              <span>Categorías</span>
            </div>
            <div>
              <strong>-17%</strong>
              <span>Hasta en ofertas</span>
            </div>
          </div>
        </div>

        <div className="titulo-adorno">
          <span>🧱</span>
          <span>🔧</span>
          <span>🎨</span>
          <span>🏗️</span>
        </div>
      </section>

      {/* FILTROS */}
      <div className="filtros">
        {[
          ["todos", "✨ Todos"],
          ["materiales", "🧱 Materiales"],
          ["fierros", "🏗️ Fierros"],
          ["pinturas", "🎨 Pinturas"],
          ["herramientas", "🔧 Herramientas"],
        ].map(([valor, texto]) => (
          <label
            key={valor}
            className={filtro === valor ? "filtro-activo" : ""}
            onClick={() => setFiltro(valor)}
          >
            {texto}
          </label>
        ))}
      </div>

      {/* PRODUCTOS */}
      <section className="catalogo">
        {productosFiltrados.map((producto) => (
          <article
            className="tarjeta"
            key={producto.codigo}
            data-cat={producto.categoria}
          >
            <span className="cinta">-{producto.descuento}%</span>

            <div className="foto">
              <img
                src={producto.imagen}
                alt={producto.nombre}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <span className="categoria">{producto.categoria}</span>

            <h3>{producto.nombre}</h3>
            <p>{producto.descripcion}</p>

            <p>
              <strong>Marca:</strong> ConstruMax
            </p>
            <p>
              <strong>Presentación:</strong> {producto.presentacion}
            </p>
            <p>
              <strong>Código:</strong> {producto.codigo}
            </p>
            <p>
              <strong>Disponibilidad:</strong>
              <span className="disponible">Disponible</span>
            </p>

            <del>S/ {producto.anterior.toFixed(2)}</del>

            <h3 className="precio">S/ {producto.precio.toFixed(2)}</h3>

            <p className="oferta">
              Oferta especial: {producto.descuento}% de descuento
            </p>

            <div className="cantidad">
              <label>Cantidad:</label>
              <input
                type="number"
                min="1"
                value={cantidades[producto.codigo] || 1}
                onChange={(e) =>
                  cambiarCantidad(producto.codigo, e.target.value)
                }
              />
            </div>

            <button
              type="button"
              onClick={() => agregarAlCarrito(producto)}
            >
              Agregar al pedido
            </button>
          </article>
        ))}
      </section>

      {/* BOTÓN FLOTANTE DEL CARRITO */}
      <div id="carrito-flotante">
        <button
          id="boton-carrito"
          type="button"
          onClick={() => setCarritoAbierto(!carritoAbierto)}
          aria-label="Abrir carrito"
        >
          🛒
          <span id="contador-carrito">{totalProductos}</span>
        </button>
      </div>

      {/* PANEL DEL CARRITO */}
      <div className={`contenido-carrito ${carritoAbierto ? "activo" : ""}`}>
        <div className="cabecera-carrito">
          <h2>🛒 Mi carrito</h2>

          <button
            id="cerrar-carrito"
            type="button"
            onClick={() => setCarritoAbierto(false)}
          >
            ✕
          </button>
        </div>

        <div id="lista-carrito">
          {carrito.length === 0 ? (
            <div className="carrito-vacio">
              <div className="icono-vacio">🛒</div>
              <h3>Tu carrito está vacío</h3>
              <p>Agrega productos para realizar tu pedido.</p>
            </div>
          ) : (
            carrito.map((producto) => (
              <div key={producto.codigo}>
                <img src={producto.imagen} alt={producto.nombre} />

                <div>
                  <h3>{producto.nombre}</h3>
                  <p>S/ {producto.precio.toFixed(2)} por unidad</p>
                  <p>
                    Subtotal: S/{" "}
                    {(producto.precio * producto.cantidad).toFixed(2)}
                  </p>
                </div>

                <label>
                  Cantidad:
                  <input
                    type="number"
                    min="1"
                    value={producto.cantidad}
                    onChange={(e) =>
                      cambiarCantidadCarrito(producto.codigo, e.target.value)
                    }
                  />
                </label>

                <button
                  type="button"
                  onClick={() => eliminarProducto(producto.codigo)}
                >
                  Eliminar
                </button>
              </div>
            ))
          )}
        </div>

        <div className="total-carrito">
          <span>Total:</span>
          <strong>S/ {totalPrecio.toFixed(2)}</strong>
        </div>

        <div className="acciones-carrito">
          <button
            className="vaciar"
            type="button"
            onClick={vaciarCarrito}
          >
            Vaciar carrito
          </button>

          <button
            className="cotizar"
            type="button"
            onClick={() => {
              if (carrito.length === 0) {
                alert("Primero agrega productos al carrito.");
                return;
              }

              localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
              setCarritoAbierto(false);
              window.location.hash = "#cotizacion";
            }}
          >
            Continuar con la cotización
          </button>
        </div>
      </div>
    </div>
  );
}

export default Catalogo;