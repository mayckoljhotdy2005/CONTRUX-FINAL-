import { useState, useEffect } from 'react';
import './App.css';

// COMPONENTES
import Header from './components/Header';
import Footer from './components/Footer';

// PÁGINAS
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import Cotizacion from './pages/Cotizacion';
import Consulta from './pages/Consulta';
import Pago from './pages/Pago';
import Actualizar from './pages/Actualizar';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Panel from './pages/Panel';

function App() {
  const [pagina, setPagina] = useState(
    window.location.hash || '#inicio'
  );

  useEffect(() => {
    const cambiarPagina = () => {
      setPagina(window.location.hash || '#inicio');
      window.scrollTo(0, 0);
    };

    window.addEventListener('hashchange', cambiarPagina);

    return () => {
      window.removeEventListener('hashchange', cambiarPagina);
    };
  }, []);

  const rutaBase = pagina.split('?')[0];

  if (rutaBase === '#panel') {
    return <Panel />;
  }

  if (rutaBase === '#login') {
    return <Login />;
  }

  const mostrarPagina = () => {
    switch (rutaBase) {
      case '#inicio':
        return <Inicio />;
      case '#catalogo':
        return <Catalogo />;
      case '#cotizacion':
        return <Cotizacion />;
      case '#consulta':
        return <Consulta />;
      case '#pago':
        return <Pago />;
      case '#actualizar':
        return <Actualizar />;
      case '#contacto':
        return <Contacto />;
      default:
        return <Inicio />;
    }
  };

  return (
    <>
      <Header />
      <main>{mostrarPagina()}</main>
      <Footer />
    </>
  );
}

export default App;