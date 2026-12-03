
import '../styles/style.css'

function Inicio() {
  return (
    <>
      {/* BARRA INFORMATIVA */}
      <section className="barra-informativa">
        <div className="barra-item">
          <b></b><span>Opciones de entrega</span>
        </div>
        <div className="barra-item">
          <b></b><span>Precios competitivos</span>
        </div>
        <div className="barra-item">
          <b></b><span>Productos para tus proyectos</span>
        </div>
        <div className="barra-item">
          <b></b><span>Cotizaciones personalizadas</span>
        </div>
      </section>

      {/* INICIO PRINCIPAL */}
      <section className="inicio">
        <span className="forma forma-1"></span>
        <span className="forma forma-2"></span>

        <div className="inicio-contenido">
          <span className="etiqueta">
            CONSTRUCCIÓN Y MEJORAMIENTO
          </span>

          <h2>
            Todo lo que necesitas para hacer realidad{' '}
            <em>tus proyectos</em>
          </h2>

          <p>
            En <strong>ConstruMax Perú</strong> encontrarás
            materiales, herramientas y productos de calidad
            para construcción, remodelación y mejoramiento
            del hogar.
          </p>

          <p>
            Te ayudamos a encontrar las mejores opciones
            para tu proyecto, con precios competitivos,
            atención personalizada y alternativas de entrega.
          </p>

          <div className="botones">
            <a href="#catalogo" className="boton-principal">
              Ver catálogo
            </a>
            <a href="#cotizacion" className="boton-secundario">
              Solicitar cotización
            </a>
          </div>

          <div className="confianza">
            <div>
              <strong>Calidad</strong>
              <span>Productos seleccionados</span>
            </div>
            <div>
              <strong>Atención</strong>
              <span>Orientación personalizada</span>
            </div>
            <div>
              <strong>Entrega</strong>
              <span>Opciones según tu necesidad</span>
            </div>
          </div>
        </div>

        <div className="inicio-imagen">
          <div className="imagen-construccion">
            <div className="icono-grande">🏠</div>
            <span className="tarjeta-etiqueta">
              TU PROYECTO, NUESTRA SOLUCIÓN
            </span>
            <h3>ConstruMax</h3>
            <p>
              Materiales, herramientas y soluciones para
              construir, renovar y mejorar.
            </p>

            <div className="mini-datos">
              <div><strong>01</strong><span>Calidad</span></div>
              <div><strong>02</strong><span>Precio</span></div>
              <div><strong>03</strong><span>Servicio</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ESTADÍSTICAS */}
      <section className="estadisticas">
        <div className="estadistica">
          <span className="estadistica-numero">100%</span>
          <span className="estadistica-texto">Atención personalizada</span>
        </div>
        <div className="estadistica">
          <span className="estadistica-numero">+20</span>
          <span className="estadistica-texto">Productos disponibles</span>
        </div>
        <div className="estadistica">
          <span className="estadistica-numero">4</span>
          <span className="estadistica-texto">Categorías principales</span>
        </div>
        <div className="estadistica">
          <span className="estadistica-numero">24/7</span>
          <span className="estadistica-texto">Recepción de solicitudes</span>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="categorias">
        <div className="titulo-seccion">
          <span className="etiqueta">NUESTROS PRODUCTOS</span>
          <h2>Encuentra lo que necesitas</h2>
          <p>
            Explora nuestras principales categorías y encuentra
            productos para cada etapa de tu proyecto.
          </p>
        </div>

        <div className="categorias-contenedor">
          <article className="categoria">
            <div className="categoria-icono"></div>
            <span className="categoria-numero">01</span>
            <h3>Materiales de construcción</h3>
            <p>
              Cemento, ladrillos, arena, fierros y otros materiales
              fundamentales para tus proyectos.
            </p>
            <a href="#catalogo">Ver productos →</a>
          </article>

          <article className="categoria">
            <div className="categoria-icono"></div>
            <span className="categoria-numero">02</span>
            <h3>Herramientas</h3>
            <p>
              Herramientas para construcción, instalación,
              reparación y trabajos de mejoramiento.
            </p>
            <a href="#catalogo">Ver productos →</a>
          </article>

          <article className="categoria">
            <div className="categoria-icono"></div>
            <span className="categoria-numero">03</span>
            <h3>Pinturas y acabados</h3>
            <p>
              Productos para renovar, proteger y mejorar
              diferentes espacios de tu hogar.
            </p>
            <a href="#catalogo">Ver productos →</a>
          </article>

          <article className="categoria">
            <div className="categoria-icono">🔧</div>
            <span className="categoria-numero">04</span>
            <h3>Accesorios</h3>
            <p>
              Complementos y productos útiles para facilitar
              tus trabajos de construcción y reparación.
            </p>
            <a href="#catalogo">Ver productos →</a>
          </article>
        </div>
      </section>

      {/* POR QUÉ ELEGIRNOS */}
      <section className="nosotros">
        <div className="titulo-seccion">
          <span className="etiqueta">CONSTRU MAX</span>
          <h2>¿Por qué elegirnos?</h2>
          <p>
            Queremos que encuentres los productos adecuados para
            realizar tus proyectos de forma práctica y segura.
          </p>
        </div>

        <div className="beneficios">
          <div className="beneficio">
            <div className="beneficio-icono">✓</div>
            <h3>Productos de calidad</h3>
            <p>
              Ofrecemos materiales y herramientas seleccionados
              para ayudarte a desarrollar tus proyectos.
            </p>
          </div>

          <div className="beneficio">
            <div className="beneficio-icono">S/</div>
            <h3>Buenos precios</h3>
            <p>
              Contamos con precios competitivos para ayudarte
              a cuidar tu presupuesto.
            </p>
          </div>

          <div className="beneficio">
            <div className="beneficio-icono"></div>
            <h3>Atención personalizada</h3>
            <p>
              Te orientamos para encontrar los productos
              adecuados para tus necesidades.
            </p>
          </div>

          <div className="beneficio">
            <div className="beneficio-icono"></div>
            <h3>Opciones de entrega</h3>
            <p>
              Puedes elegir entre recojo en tienda o delivery
              según tu necesidad.
            </p>
          </div>
        </div>
      </section>

      {/* PROCESO */}
      <section className="proceso">
        <div className="titulo-seccion">
          <span className="etiqueta">CÓMO FUNCIONA</span>
          <h2>Solicitar una cotización es sencillo</h2>
          <p>
            Te acompañamos durante el proceso para que puedas
            gestionar tu solicitud fácilmente.
          </p>
        </div>

        <div className="proceso-contenedor">
          <div className="paso">
            <span className="paso-numero">01</span>
            <div className="paso-icono"></div>
            <h3>Solicita</h3>
            <p>
              Completa el formulario con los datos de tu proyecto
              y los productos que necesitas.
            </p>
          </div>

          <div className="paso-flecha">→</div>

          <div className="paso">
            <span className="paso-numero">02</span>
            <div className="paso-icono"></div>
            <h3>Revisamos</h3>
            <p>
              Nuestro equipo revisa la información registrada
              en tu solicitud.
            </p>
          </div>

          <div className="paso-flecha">→</div>

          <div className="paso">
            <span className="paso-numero">03</span>
            <div className="paso-icono"></div>
            <h3>Cotizamos</h3>
            <p>
              Evaluamos los materiales y cantidades indicadas
              para preparar tu cotización.
            </p>
          </div>

          <div className="paso-flecha">→</div>

          <div className="paso">
            <span className="paso-numero">04</span>
            <div className="paso-icono">✅</div>
            <h3>Confirmamos</h3>
            <p>
              Puedes consultar el estado de tu solicitud
              y continuar con el proceso.
            </p>
          </div>
        </div>
      </section>

      {/* SERVICIOS */}
      <section className="servicios">
        <div className="titulo-seccion">
          <span className="etiqueta">NUESTROS SERVICIOS</span>
          <h2>Soluciones para tus proyectos</h2>
          <p>
            Encuentra todo lo necesario para realizar tus trabajos
            de construcción y remodelación.
          </p>
        </div>

        <div className="servicios-contenedor">
          <div className="servicio">
            <div className="servicio-icono"></div>
            <h3>Materiales de construcción</h3>
            <p>
              Cemento, ladrillos, arena, fierros y otros
              materiales para construcción.
            </p>
          </div>

          <div className="servicio">
            <div className="servicio-icono"></div>
            <h3>Herramientas</h3>
            <p>
              Herramientas para trabajos de construcción,
              instalación y reparación.
            </p>
          </div>

          <div className="servicio">
            <div className="servicio-icono"></div>
            <h3>Pinturas y acabados</h3>
            <p>
              Productos para renovar, proteger y mejorar
              los espacios de tu hogar.
            </p>
          </div>
        </div>
      </section>

      {/* INFORMACIÓN */}
      <section className="informacion">
        <div className="informacion-contenido">
          <span className="etiqueta">ATENCIÓN CONSTRUMAX</span>
          <h2>Estamos listos para ayudarte</h2>
          <p>
            Si tienes dudas sobre algún producto, necesitas una
            cotización o quieres conocer nuestras opciones de
            entrega, puedes comunicarte con nosotros.
          </p>

          <div className="informacion-datos">
            <div className="dato">
              <span>🙋</span>
              <div>
                <strong>Atención</strong>
                <p>Asesoría personalizada</p>
              </div>
            </div>

            <div className="dato">
              <span>🚚</span>
              <div>
                <strong>Entrega</strong>
                <p>Delivery o recojo en tienda</p>
              </div>
            </div>

            <div className="dato">
              <span>📋</span>
              <div>
                <strong>Cotizaciones</strong>
                <p>Solicitudes personalizadas</p>
              </div>
            </div>
          </div>
        </div>

        <div className="informacion-accion">
          <div className="informacion-card">
            <span>¿Tienes un proyecto?</span>
            <strong>Cuéntanos qué necesitas.</strong>
            <a href="#cotizacion" className="boton-principal">
              Solicitar cotización
            </a>
          </div>
        </div>
      </section>

      {/* LLAMADO A LA ACCIÓN */}
      <section className="llamada">
        <div>
          <span className="llamada-etiqueta">
            CONSTRUYE TUS IDEAS
          </span>
          <h2>¿Tienes un proyecto en mente?</h2>
          <p>
            Solicita una cotización y encuentra los materiales
            que necesitas para hacerlo realidad.
          </p>
        </div>

        <div className="llamada-botones">
          <a href="#cotizacion" className="boton-cotizacion">
            Solicitar cotización
          </a>
          <a href="#catalogo" className="boton-llamada-secundario">
            Ver catálogo
          </a>
        </div>
      </section>
    </>
  )
}

export default Inicio
