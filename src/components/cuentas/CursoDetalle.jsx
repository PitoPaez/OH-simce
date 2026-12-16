import { useCallback, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  actualizarEstudiante,
  agregarEstudiante,
  agregarEstudiantesLote,
  cambiarActivo,
  cambiarCodigo,
  darPinNuevo,
  listarEstudiantes,
  obtenerCredenciales,
  verPin,
} from '../../services/profesorService.js';
import FormularioEstudiante from './FormularioEstudiante.jsx';
import PegarLista from './PegarLista.jsx';
import Credenciales from './Credenciales.jsx';

// El QR lleva a esta misma página con ?curso=CODIGO: la pantalla de ingreso queda con el curso elegido.
function direccionQr(codigo) {
  return `${window.location.origin}${window.location.pathname}?curso=${encodeURIComponent(codigo)}`;
}

export default function CursoDetalle({ token, curso, onCursoActualizado }) {
  const [estudiantes, setEstudiantes] = useState([]);
  const [modo, setModo] = useState(null); // null | 'agregar' | 'pegar' | { editar: estudiante }
  const [mensajes, setMensajes] = useState([]); // avisos y PIN nuevos que el profesor debe comunicar
  const [error, setError] = useState('');
  const [qrGrande, setQrGrande] = useState(false);
  const [credenciales, setCredenciales] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setEstudiantes(await listarEstudiantes(token, curso.id));
    } catch (e) {
      setError(e.message);
    }
  }, [token, curso.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function ejecutar(accion) {
    setError('');
    try {
      return await accion();
    } catch (e) {
      setError(e.message);
      return null;
    }
  }

  async function nuevoCodigo() {
    const ok = window.confirm(
      'Se generará un código nuevo y el QR actual dejará de funcionar.\n' +
        'Las cuentas de tus estudiantes y su avance no cambian.\n\n¿Generar un código nuevo?',
    );
    if (!ok) return;
    const actualizado = await ejecutar(() => cambiarCodigo(token, curso.id));
    if (actualizado) onCursoActualizado(actualizado);
  }

  async function guardarNuevo(datos) {
    const r = await agregarEstudiante(token, curso.id, datos);
    setMensajes([
      `Se creó a ${r.estudiante.nombreCompleto}. Entra como «${r.estudiante.usuarioParaEntrar}» con el PIN ${r.pin}.`,
      ...r.avisos,
    ]);
    setModo(null);
    cargar();
  }

  async function guardarLote(lista) {
    const creados = await agregarEstudiantesLote(token, curso.id, lista);
    const avisos = creados.flatMap((r) => r.avisos);
    setMensajes([
      `Se crearon ${creados.length} estudiantes. Usa «Imprimir credenciales» para entregarles su usuario y su PIN.`,
      ...new Set(avisos),
    ]);
    setModo(null);
    cargar();
  }

  async function guardarEdicion(estudiante, datos) {
    const r = await actualizarEstudiante(token, curso.id, estudiante.id, datos);
    setMensajes(r.avisos.length ? r.avisos : [`Se guardaron los cambios de ${r.estudiante.nombreCompleto}.`]);
    setModo(null);
    cargar();
  }

  async function pinNuevo(estudiante) {
    const ok = window.confirm(
      `¿Dar un PIN nuevo a ${estudiante.nombreCompleto}?\n` +
        'El PIN anterior dejará de funcionar y la cuenta se desbloquea.',
    );
    if (!ok) return;
    const r = await ejecutar(() => darPinNuevo(token, curso.id, estudiante.id));
    if (r) {
      setMensajes([`PIN nuevo de «${r.usuarioParaEntrar}»: ${r.pin}. Entrégaselo solo a ese estudiante.`]);
      cargar();
    }
  }

  async function activar(estudiante, activo) {
    if (!activo) {
      const ok = window.confirm(
        `¿Sacar a ${estudiante.nombreCompleto} del curso?\nYa no podrá entrar, pero su avance se conserva.`,
      );
      if (!ok) return;
    }
    if (await ejecutar(() => cambiarActivo(token, curso.id, estudiante.id, activo))) cargar();
  }

  async function imprimir() {
    const lista = await ejecutar(() => obtenerCredenciales(token, curso.id));
    if (lista) setCredenciales(lista);
  }

  if (credenciales) {
    return <Credenciales curso={curso} credenciales={credenciales} onVolver={() => setCredenciales(null)} />;
  }

  const activos = estudiantes.filter((e) => e.activo);
  const inactivos = estudiantes.filter((e) => !e.activo);
  const bloqueados = activos.filter((e) => e.bloqueado).length;

  return (
    <div className="curso">
      <header className="curso__encabezado">
        <h1>
          4° básico {curso.letra} · {curso.anio}
        </h1>
        <p className="texto-suave">{curso.colegio}</p>
      </header>

      <section className="tarjeta-cuenta codigo-curso">
        <div className="codigo-curso__texto">
          <h2>Código del curso</h2>
          <p className="codigo-curso__codigo">{curso.codigoAcceso}</p>
          <p className="texto-suave">
            En la sala, tus estudiantes escanean el QR. En su casa, escriben este código. El código solo indica el
            curso: para entrar también necesitan su nombre y su PIN.
          </p>
          <div className="acciones">
            <button type="button" className="boton boton--suave boton--chico" onClick={() => setQrGrande(true)}>
              Mostrar QR en grande
            </button>
            <button type="button" className="boton boton--texto" onClick={nuevoCodigo}>
              Generar código nuevo
            </button>
          </div>
        </div>
        <QRCodeSVG value={direccionQr(curso.codigoAcceso)} size={148} marginSize={2} title="QR del curso" />
      </section>

      {qrGrande && (
        <div className="qr-grande" role="dialog" aria-modal="true" aria-label="QR del curso">
          <QRCodeSVG value={direccionQr(curso.codigoAcceso)} size={360} marginSize={2} />
          <p className="qr-grande__codigo">{curso.codigoAcceso}</p>
          <button type="button" className="boton boton--principal" onClick={() => setQrGrande(false)} autoFocus>
            Cerrar
          </button>
        </div>
      )}

      {mensajes.length > 0 && (
        <div className="aviso aviso--exito" role="status">
          {mensajes.map((m) => (
            <p key={m}>{m}</p>
          ))}
          <button type="button" className="boton boton--texto" onClick={() => setMensajes([])}>
            Entendido
          </button>
        </div>
      )}
      {error && (
        <p className="aviso aviso--error" role="alert">
          {error}
        </p>
      )}

      <section className="estudiantes">
        <div className="estudiantes__encabezado">
          <h2>
            Estudiantes <span className="texto-suave">({activos.length})</span>
          </h2>
          <div className="acciones">
            <button type="button" className="boton boton--principal boton--chico" onClick={() => setModo('agregar')}>
              + Agregar estudiante
            </button>
            <button type="button" className="boton boton--suave boton--chico" onClick={() => setModo('pegar')}>
              Pegar lista
            </button>
            <button
              type="button"
              className="boton boton--suave boton--chico"
              onClick={imprimir}
              disabled={activos.length === 0}
            >
              Imprimir credenciales
            </button>
          </div>
        </div>

        {bloqueados > 0 && (
          <p className="aviso aviso--alerta">
            {bloqueados === 1 ? 'Hay 1 estudiante bloqueado' : `Hay ${bloqueados} estudiantes bloqueados`} por
            equivocarse 5 veces con su PIN. Dale un PIN nuevo para que pueda entrar.
          </p>
        )}

        {modo === 'agregar' && (
          <FormularioEstudiante titulo="Agregar estudiante" onGuardar={guardarNuevo} onCancelar={() => setModo(null)} />
        )}
        {modo === 'pegar' && <PegarLista onGuardar={guardarLote} onCancelar={() => setModo(null)} />}
        {modo?.editar && (
          <FormularioEstudiante
            titulo={`Editar a ${modo.editar.nombreCompleto}`}
            inicial={modo.editar}
            onGuardar={(datos) => guardarEdicion(modo.editar, datos)}
            onCancelar={() => setModo(null)}
          />
        )}

        {activos.length === 0 ? (
          <p className="texto-suave">Todavía no hay estudiantes. Agrégalos de a uno o pega la lista del curso.</p>
        ) : (
          <TablaEstudiantes
            estudiantes={activos}
            onVerPin={(e) => verPin(token, curso.id, e.id)}
            onEditar={(e) => setModo({ editar: e })}
            onPinNuevo={pinNuevo}
            onSacar={(e) => activar(e, false)}
          />
        )}

        {inactivos.length > 0 && (
          <details className="inactivos">
            <summary>Fuera del curso ({inactivos.length})</summary>
            <ul>
              {inactivos.map((e) => (
                <li key={e.id}>
                  {e.nombreCompleto}{' '}
                  <button type="button" className="boton boton--texto" onClick={() => activar(e, true)}>
                    Volver a habilitar
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </div>
  );
}

function TablaEstudiantes({ estudiantes, onVerPin, onEditar, onPinNuevo, onSacar }) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th scope="col">Entra como</th>
            <th scope="col">Nombre completo</th>
            <th scope="col">PIN</th>
            <th scope="col">Estado</th>
            <th scope="col">
              <span className="solo-lector">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {estudiantes.map((e) => (
            <tr key={e.id}>
              <td className="tabla__usuario">
                {e.nombreUsuario}
                {e.usaNumero && <span className="etiqueta-numero">{e.numero}</span>}
              </td>
              <td>{e.nombreCompleto}</td>
              <td>
                <CeldaPin cargar={() => onVerPin(e)} />
              </td>
              <td>
                {e.bloqueado ? (
                  <span className="estado estado--bloqueado">Bloqueado</span>
                ) : (
                  <span className="estado">{e.ultimoAcceso ? 'Activo' : 'Aún no entra'}</span>
                )}
              </td>
              <td className="tabla__acciones">
                <button type="button" className="boton boton--texto" onClick={() => onEditar(e)}>
                  Editar
                </button>
                <button type="button" className="boton boton--texto" onClick={() => onPinNuevo(e)}>
                  PIN nuevo
                </button>
                <button type="button" className="boton boton--texto boton--peligro" onClick={() => onSacar(e)}>
                  Sacar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// El PIN aparece oculto. Al tocar el ojo se pide al servidor y se muestra 10 segundos.
const SEGUNDOS_VISIBLE = 10;

function CeldaPin({ cargar }) {
  const [pin, setPin] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!pin) return undefined;
    const t = setTimeout(() => setPin(null), SEGUNDOS_VISIBLE * 1000);
    return () => clearTimeout(t);
  }, [pin]);

  async function mostrar() {
    if (pin) {
      setPin(null);
      return;
    }
    setCargando(true);
    setError(false);
    try {
      setPin((await cargar()).pin);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  }

  return (
    <span className="celda-pin">
      <span className="celda-pin__valor" aria-live="polite">
        {pin ?? '● ● ● ●'}
      </span>
      <button
        type="button"
        className="celda-pin__ojo"
        onClick={mostrar}
        disabled={cargando}
        aria-label={pin ? 'Ocultar PIN' : 'Ver PIN'}
        title={pin ? 'Ocultar PIN' : `Ver PIN (${SEGUNDOS_VISIBLE} segundos)`}
      >
        <svg viewBox="0 0 24 24" className="icono" aria-hidden="true" fill="none">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {pin && <path d="M4 4l16 16" />}
        </svg>
      </button>
      {error && <span className="celda-pin__error">No se pudo</span>}
    </span>
  );
}
