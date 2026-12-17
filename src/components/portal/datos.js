import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { textoPlano } from '../../lib/formato.js';

// Lo que hace el portal cuando el token venció (vuelve al login).
export const SesionVencida = createContext(() => {});

// Carga datos con una función que devuelve una promesa. Vuelve a cargar cuando cambia la función
// (envolverla en useCallback con sus dependencias) o al llamar a recargar().
export function useDatos(cargar) {
  const alVencer = useContext(SesionVencida);
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null });
  const [vuelta, setVuelta] = useState(0);

  useEffect(() => {
    let vigente = true;
    setEstado((e) => ({ ...e, cargando: true, error: null }));
    cargar()
      .then((datos) => vigente && setEstado({ datos, cargando: false, error: null }))
      .catch((error) => {
        if (!vigente) return;
        if (error.estado === 401) alVencer();
        setEstado({ datos: null, cargando: false, error });
      });
    return () => {
      vigente = false;
    };
  }, [cargar, vuelta, alVencer]);

  const recargar = useCallback(() => setVuelta((v) => v + 1), []);
  return { ...estado, recargar };
}

// ---------- Formato ----------

const NIVELES = { '4B': '4° básico' };

export const EJES = {
  numeros: 'Números y operaciones',
  patrones: 'Patrones y álgebra',
  geometria: 'Geometría',
  medicion: 'Medición',
  datos: 'Datos y probabilidades',
};

export function nombreCurso(curso) {
  return `${NIVELES[curso.idNivel] ?? curso.idNivel} ${curso.letra}`;
}

export function nombreCompleto(persona) {
  return `${persona.nombres} ${persona.apellidos}`;
}

// 45 → "45 s"; 118 → "1 min 58 s"; 3720 → "1 h 2 min".
export function duracion(segundos) {
  if (segundos == null) return '—';
  const s = Math.round(segundos);
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;
  return `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`;
}

// Un decimal, con coma: 1 → "1,0"; 0.35 → "0,4".
export function decimal(valor) {
  return valor == null ? '—' : Number(valor).toFixed(1).replace('.', ',');
}

// "1 error", "3 errores"
export function cantidad(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural}`;
}

export function porcentaje(valor) {
  return valor == null ? '—' : `${valor} %`;
}

// "hoy", "ayer", "hace 3 días", "hace 2 semanas" o la fecha.
export function haceCuanto(fecha) {
  if (!fecha) return 'Nunca';
  const dia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dias = Math.round((dia(new Date()) - dia(new Date(fecha))) / 86400000);
  if (dias <= 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  if (dias < 14) return `Hace ${dias} días`;
  if (dias < 60) return `Hace ${Math.floor(dias / 7)} semanas`;
  return fechaCorta(fecha);
}

export function fechaCorta(fecha) {
  return new Date(fecha).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fechaHora(fecha) {
  return new Date(fecha).toLocaleString('es-CL', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// El enunciado sin las marcas [[dato]] y {{pregunta}}, cortado si es muy largo.
export function enunciadoCorto(enunciado, largo = 140) {
  const texto = textoPlano(enunciado ?? '');
  return texto.length > largo ? `${texto.slice(0, largo).trimEnd()}…` : texto;
}

// Contraseña fácil de dictar a un niño: palabra + 3 números (por ejemplo, "luna-482").
const PALABRAS = ['luna', 'sol', 'nube', 'gato', 'pino', 'rio', 'mar', 'lapiz', 'flor', 'faro', 'puma', 'kiwi'];
export function contrasenaSugerida() {
  const palabra = PALABRAS[Math.floor(Math.random() * PALABRAS.length)];
  return `${palabra}-${String(Math.floor(Math.random() * 900) + 100)}`;
}

// "Ana María" "Rojas Pérez" → "ana.rojas" (sin tildes ni ñ, que cuestan al escribir).
export function usuarioSugerido(nombres, apellidos) {
  const limpio = (t) =>
    (t ?? '')
      .trim()
      .split(/\s+/)[0]
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  const a = limpio(nombres);
  const b = limpio(apellidos);
  return a && b ? `${a}.${b}` : a || b;
}
