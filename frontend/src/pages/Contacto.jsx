
import { useState } from 'react';
import '../styles/contacto.css';

function Contacto() {
  const [mensaje, setMensaje] = useState('');
  const [progreso, setProgreso] = useState(0);

  const actualizarProgreso = (e) => {
    const formulario = e.currentTarget;

    const campos = [
      formulario.elements.nombre,
      formulario.elements.correo,
      formulario.elements.telefono,
      formulario.elements.asunto,
      formulario.elements.mensaje
    ];

    const completados = campos.filter(
      campo => campo.value.trim() !== ''
    ).length;

    setProgreso(completados * 20);
  };

  const enviarFormulario = (e) => {
    e.preventDefault();

    setMensaje('¡Tu mensaje fue enviado correctamente!');
    e.currentTarget.reset();
    setProgreso(0);

    setTimeout(() => {
      setMensaje('');
    }, 4000);
  };

  const limpiarFormulario = () => {
    setProgreso(0);
    setMensaje('');
  };

  return (
    <section id="contacto">

      {/* ENCABEZADO */}
      <div className="titulo">
        <div className="titulo-texto">
          <span className="etiqueta">
            ESTAMOS PARA AYUDARTE
          </span>

          <h2>
            Contácta<em>nos</em>
          </h2>

          <p>
            En ConstruMax Perú estamos listos para ayudarte.
            Comunícate con nuestro equipo y recibe atención
            para tus proyectos de construcción.
          </p>
        </div>

        <div className="titulo-adorno">
          <span>📞</span>
          <span>✉️</span>
          <span>🏗️</span>
          <span>📍</span>
        </div>

        <div className="forma forma-1"></div>
        <div className="forma forma-2"></div>
      </div>

      {/* INFORMACIÓN Y FORMULARIO */}
      <div className="contacto-contenedor">

        {/* INFORMACIÓN */}
        <div className="informacion">

          <div className="aro aro-1"></div>
          <div className="aro aro-2"></div>

          <div className="info-superior">
            <span className="pequeno-titulo">
              CONSTRUMAX PERÚ
            </span>

            <span className="estado-tienda">
              <span className="punto-vivo"></span>
              Atención disponible
            </span>
          </div>

          <h2>Información de contacto</h2>

          <p className="descripcion">
            Ponte en contacto con nosotros.
            Resolveremos tus dudas y te orientaremos
            para encontrar los materiales que necesitas.
          </p>

          <div className="dato" style={{ '--i': 0 }}>
            <div className="dato-icono">📍</div>

            <div>
              <h3>Ubicación</h3>
              <p>Huancayo, Junín - Perú</p>
            </div>
          </div>

          <div className="dato" style={{ '--i': 1 }}>
            <div className="dato-icono">📞</div>

            <div>
              <h3>Teléfono</h3>
              <p>Comunícate con nuestro equipo.</p>
            </div>
          </div>

          <div className="dato" style={{ '--i': 2 }}>
            <div className="dato-icono">✉️</div>

            <div>
              <h3>Correo electrónico</h3>
              <p>contacto@construmax.pe</p>
            </div>
          </div>

          <div className="mensaje">
            <h3>¡Estamos para ayudarte!</h3>

            <p>
              Envíanos tu mensaje y estaremos atentos
              para brindarte la información que necesitas.
            </p>
          </div>

        </div>

        {/* FORMULARIO */}
        <div className="formulario">

          <h2>Envíanos un mensaje</h2>

          <p className="descripcion-formulario">
            Completa los siguientes campos para comunicarte con nosotros.
          </p>

          <div className="progreso-form">
            <div
              className="progreso-barra"
              style={{ width: `${progreso}%` }}
            ></div>

            <span>{progreso}% completado</span>
          </div>

          <form
            onSubmit={enviarFormulario}
            onChange={actualizarProgreso}
          >

            <div className="fila">

              <div className="grupo" style={{ '--i': 0 }}>
                <label htmlFor="nombre">
                  Nombre completo
                </label>

                <div className="caja">
                  <span className="icono">👤</span>

                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    placeholder="Ingresa tu nombre"
                    required
                  />
                </div>
              </div>

              <div className="grupo" style={{ '--i': 1 }}>
                <label htmlFor="telefono">
                  Teléfono
                </label>

                <div className="caja">
                  <span className="icono">📱</span>

                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    placeholder="Ingresa tu teléfono"
                    required
                  />
                </div>
              </div>

            </div>

            <div className="grupo" style={{ '--i': 2 }}>
              <label htmlFor="correo">
                Correo electrónico
              </label>

              <div className="caja">
                <span className="icono">✉️</span>

                <input
                  type="email"
                  id="correo"
                  name="correo"
                  placeholder="ejemplo@correo.com"
                  required
                />
              </div>
            </div>

            <div className="grupo" style={{ '--i': 3 }}>
              <label htmlFor="asunto">
                Asunto
              </label>

              <div className="caja">
                <span className="icono">📋</span>

                <select
                  id="asunto"
                  name="asunto"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Selecciona un asunto
                  </option>

                  <option value="Productos">
                    Consulta sobre productos
                  </option>

                  <option value="Precios">
                    Consulta sobre precios
                  </option>

                  <option value="Pedidos">
                    Consulta sobre pedidos
                  </option>

                  <option value="Otros">
                    Otros
                  </option>
                </select>
              </div>
            </div>

            <div className="grupo grupo-texto" style={{ '--i': 4 }}>
              <label htmlFor="mensaje">
                Tu mensaje
              </label>

              <div className="caja caja-texto">
                <span className="icono">💬</span>

                <textarea
                  id="mensaje"
                  name="mensaje"
                  placeholder="Escribe tu mensaje aquí..."
                  required
                ></textarea>
              </div>
            </div>

            <div className="botones">

              <button
                type="submit"
                className="btn-enviar"
              >
                Enviar mensaje
              </button>

              <button
                type="reset"
                className="btn-limpiar"
                onClick={limpiarFormulario}
              >
                Limpiar
              </button>

            </div>

            <p className="seguro">
              🔒 Tus datos serán utilizados únicamente para atender tu consulta.
            </p>

          </form>
        </div>

      </div>

      {/* BENEFICIOS */}
      <div className="atencion">

        <span className="etiqueta etiqueta-clara">
          NUESTRO COMPROMISO
        </span>

        <h2>¿Por qué contactarnos?</h2>

        <div className="atencion-contenedor">

          <div className="atencion-card">
            <div className="atencion-icono">⚡</div>

            <h3>Atención rápida</h3>

            <p>
              Estamos preparados para atender tus consultas y orientarte.
            </p>
          </div>

          <div className="atencion-card">
            <div className="atencion-icono">🏗️</div>

            <h3>Asesoramiento</h3>

            <p>
              Te ayudamos a encontrar los materiales adecuados para tu proyecto.
            </p>
          </div>

          <div className="atencion-card">
            <div className="atencion-icono">🤝</div>

            <h3>Compromiso</h3>

            <p>
              Trabajamos para brindarte una buena experiencia de atención.
            </p>
          </div>

        </div>
      </div>

      {/* NOTIFICACIÓN */}
      {mensaje && (
        <div className="toast">
          <span className="toast-icono">✅</span>

          <div>
            <strong>Mensaje registrado</strong>
            <p>{mensaje}</p>
          </div>
        </div>
      )}

    </section>
  );
}

export default Contacto;
