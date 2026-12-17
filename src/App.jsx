import { useEffect, useState } from 'react';
import './App.css';
import { obtenerEjercicios } from './services/ejercicioService.js';
import { obtenerAsignaturas } from './services/asignaturaService.js';
import { cerrarSesion, leerSesion } from './services/authService.js';
import { iniciarRegistro } from './services/practicaService.js';
import Login from './components/Login.jsx';
import BarraUsuario from './components/BarraUsuario.jsx';
import PortalProfesor from './components/portal/PortalProfesor.jsx';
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
  // usuario: el de la sesión guardada; invitado: practica sin cuenta (no se registra nada).
  const [usuario, setUsuario] = useState(() => leerSesion()?.usuario ?? null);
  const [invitado, setInvitado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [pantalla, setPantalla] = useState('inicio');
  const [sesion, setSesion] = useState(null);
  const [resultados, setResultados] = useState([]);
  const [dominados, setDominados] = useState(leerProgreso);
  const [ejercicios, setEjercicios] = useState([]);
  const [ejes, setEjes] = useState([]);
  const [registro, setRegistro] = useState(null);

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

  function salirDeLaCuenta(mensaje = '') {
    registro?.cerrar();
    cerrarSesion();
    setUsuario(null);
    setInvitado(false);
    setAviso(mensaje);
    setPantalla('inicio');
  }

  function empezar(ejeId) {
    const nueva = crearSesion(ejeId, ejercicios, ejes);
    if (nueva.ejercicios.length === 0) return; // todavía no llegan los ejercicios del backend
    registro?.cerrar();
    setSesion(nueva);
    setRegistro(iniciarRegistro(ejeId ? 'EJE' : 'MIXTA', ejeId));
    setPantalla('practica');
    window.scrollTo({ top: 0 });
  }

  function salirDePractica() {
    registro?.cerrar();
    setRegistro(null);
    setPantalla('inicio');
  }

  function terminar(nuevos) {
    registro?.cerrar();
    setRegistro(null);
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

  if (!usuario && !invitado) {
    return (
      <Login
        aviso={aviso}
        onEntrar={(u) => {
          setAviso('');
          setUsuario(u);
        }}
        onInvitado={() => {
          setAviso('');
          setInvitado(true);
        }}
      />
    );
  }

  if (usuario && usuario.rol !== 'ESTUDIANTE') {
    return <PortalProfesor usuario={usuario} onSalir={salirDeLaCuenta} />;
  }

  if (pantalla === 'practica') {
    return (
      <Practica ejes={ejes} sesion={sesion} registro={registro} onTerminar={terminar} onSalir={salirDePractica} />
    );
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
    <>
      <BarraUsuario usuario={usuario} onSalir={() => salirDeLaCuenta()} />
      <Inicio
        ejes={ejes}
        dominados={dominados}
        ejercicios={ejercicios}
        onElegirEje={empezar}
        onPracticaMixta={() => empezar(null)}
      />
    </>
  );
}

export default App;
