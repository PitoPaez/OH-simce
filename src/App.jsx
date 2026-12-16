import { useEffect, useState } from 'react';
import './App.css';
import { obtenerEjercicios } from './services/ejercicioService.js';
import { obtenerAsignaturas } from './services/asignaturaService.js';
import Inicio from './components/Inicio.jsx';
import Practica from './components/Practica.jsx';
import Resumen from './components/Resumen.jsx';

const CLAVE_PROGRESO = 'oh-simce-progreso';
const PREGUNTAS_MIXTA = 6;

function leerProgreso() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PROGRESO)) ?? {};
  } catch {
    return {};
  }
}

function guardarProgreso(progreso) {
  try {
    localStorage.setItem(CLAVE_PROGRESO, JSON.stringify(progreso));
  } catch {
    // Sin almacenamiento (modo privado): el progreso dura solo esta visita.
  }
}

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function crearSesion(ejeId, ejercicios, ejes) {
  if (ejeId) {
    const eje = ejes.find((e) => e.id === ejeId);
    return {
      ejeId,
      titulo: eje ? eje.nombre : ejeId,
      ejercicios: ejercicios.filter((e) => e.eje === ejeId),
      clave: Date.now(),
    };
  }
  return {
    ejeId: null,
    titulo: 'Práctica mixta',
    ejercicios: mezclar(ejercicios).slice(0, PREGUNTAS_MIXTA),
    clave: Date.now(),
  };
}

function App() {
  const [pantalla, setPantalla] = useState('inicio');
  const [sesion, setSesion] = useState(null);
  const [resultados, setResultados] = useState([]);
  const [dominados, setDominados] = useState(leerProgreso);
  const [ejercicios, setEjercicios] = useState([]);
  const [ejes, setEjes] = useState([]);

  useEffect(() => {
    obtenerAsignaturas()
      .then((lista) => {
        if (Array.isArray(lista)) setEjes(lista);
      })
      .catch((error) => {
        console.info('Error al cargar asignaturas:', error.message);
      });

    obtenerEjercicios()
      .then((remotos) => {
        if (Array.isArray(remotos) && remotos.length > 0) {
          setEjercicios(remotos);
        }
      })
      .catch((error) => {
        console.info('Backend no disponible: se usan las preguntas locales.', error.message);
      });
  }, []);

  function empezar(ejeId) {
    setSesion(crearSesion(ejeId, ejercicios, ejes));
    setPantalla('practica');
    window.scrollTo({ top: 0 });
  }

  function terminar(nuevos) {
    const progreso = { ...dominados };
    nuevos.forEach((r) => {
      if (r.primerIntento) progreso[r.id] = true;
    });
    setDominados(progreso);
    guardarProgreso(progreso);
    setResultados(nuevos);
    setPantalla('resumen');
    window.scrollTo({ top: 0 });
  }

  if (pantalla === 'practica') {
    return <Practica ejes={ejes} sesion={sesion} onTerminar={terminar} onSalir={() => setPantalla('inicio')} />;
  }

  if (pantalla === 'resumen') {
    return (
      <Resumen
        sesion={sesion}
        resultados={resultados}
        onRepetir={() => empezar(sesion.ejeId)}
        onInicio={() => setPantalla('inicio')}
      />
    );
  }

  return (
    <Inicio
      ejes={ejes}
      dominados={dominados}
      ejercicios={ejercicios}
      onElegirEje={empezar}
      onPracticaMixta={() => empezar(null)}
    />
  );
}

export default App;
