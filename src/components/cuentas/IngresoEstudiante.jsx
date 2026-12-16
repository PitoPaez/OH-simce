import { useEffect, useRef, useState } from 'react';
import { entrarEstudiante, obtenerCurso, obtenerNumeros } from '../../services/ingresoService.js';
import './cuentas.css';
import FondoBoceto from './escenas/FondoBoceto.jsx';
import FondoIngreso from './escenas/FondoIngreso.jsx';
import './escenas/escenas.css';

// Ingreso del estudiante en 3 pasos: curso (QR o código) -> nombre (y número si hay repetidos) -> PIN.
// codigoInicial viene del QR: la dirección del QR trae ?curso=CODIGO.
// fondo: 'animado' (el de siempre) o 'boceto' (vista de prueba con la ilustración).
export default function IngresoEstudiante({ codigoInicial = '', fondo = 'animado', onEntrar, onSoyProfesor }) {
  const [paso, setPaso] = useState(codigoInicial ? 'cargando' : 'curso');
  const [codigo, setCodigo] = useState(codigoInicial);
  const [curso, setCurso] = useState(null);
  const [nombre, setNombre] = useState('');
  const [numeros, setNumeros] = useState([]);
  const [numero, setNumero] = useState(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const campoPin = useRef(null);

  // Si llegó desde el QR, busca el curso de inmediato.
  useEffect(() => {
    if (codigoInicial) buscarCurso(codigoInicial);
  }, [codigoInicial]);

  useEffect(() => {
    if (paso === 'pin') campoPin.current?.focus();
  }, [paso]);

  async function buscarCurso(valor) {
    setError('');
    setOcupado(true);
    try {
      const encontrado = await obtenerCurso(valor);
      setCurso(encontrado);
      setCodigo(encontrado.codigo);
      setPaso('nombre');
    } catch (e) {
      setError(e.estado === 404 ? 'No encontramos ese código. Revísalo con tu profesor o profesora.' : e.message);
      setPaso('curso');
    } finally {
      setOcupado(false);
    }
  }

  async function revisarNombre(evento) {
    evento.preventDefault();
    if (!nombre.trim()) return;
    setError('');
    setOcupado(true);
    try {
      const r = await obtenerNumeros(codigo, nombre);
      if (!r.existe) {
        setError('No encontramos ese nombre en tu curso. Escríbelo como te lo dio tu profesor o profesora.');
        return;
      }
      setNumeros(r.numeros);
      setNumero(null);
      setPaso(r.numeros.length > 0 ? 'numero' : 'pin');
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  async function entrar(evento) {
    evento.preventDefault();
    if (pin.length !== 4) {
      setError('El PIN tiene 4 números.');
      return;
    }
    setError('');
    setOcupado(true);
    try {
      const sesion = await entrarEstudiante({ codigoCurso: codigo, nombreUsuario: nombre, numero, pin });
      onEntrar(sesion);
    } catch (e) {
      setError(e.message);
      setPin('');
    } finally {
      setOcupado(false);
    }
  }

  function volverANombre() {
    setPaso('nombre');
    setPin('');
    setNumero(null);
    setError('');
  }

  return (
    <div className="ingreso-escenario">
      {fondo === 'boceto' ? <FondoBoceto /> : <FondoIngreso />}
    <main className="pagina ingreso">
      <header className="ingreso__encabezado">
        <p className="marca">
          OH Simce <span>Matemática 4° básico</span>
        </p>
        <h1>¡Hola! Vamos a entrar</h1>
      </header>

      <section className="tarjeta-cuenta" aria-live="polite">
        {curso && (
          <p className="ingreso__curso">
            <span className="ingreso__curso-nombre">{curso.curso}</span>
            <span className="ingreso__curso-colegio">{curso.colegio}</span>
          </p>
        )}

        {(paso === 'curso' || paso === 'cargando') && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (codigo.trim()) buscarCurso(codigo);
            }}
          >
            <label className="campo-cuenta">
              <span className="campo-cuenta__etiqueta">Código de tu curso</span>
              <span className="campo-cuenta__ayuda">Escanea el QR de la sala o escribe el código que te dieron.</span>
              <input
                className="campo-cuenta__entrada campo-cuenta__entrada--codigo"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                maxLength={10}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="Ej: 3CXQRP"
                autoFocus
              />
            </label>
            <button type="submit" className="boton boton--principal boton--ancho" disabled={ocupado || !codigo.trim()}>
              {ocupado ? 'Buscando…' : 'Seguir'}
            </button>
          </form>
        )}

        {paso === 'nombre' && (
          <form onSubmit={revisarNombre}>
            <label className="campo-cuenta">
              <span className="campo-cuenta__etiqueta">Tu nombre de usuario</span>
              <span className="campo-cuenta__ayuda">Tu nombre y tu apellido, por ejemplo: ignacio aguilar.</span>
              <input
                className="campo-cuenta__entrada"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={120}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
              />
            </label>
            <button type="submit" className="boton boton--principal boton--ancho" disabled={ocupado || !nombre.trim()}>
              {ocupado ? 'Buscando…' : 'Seguir'}
            </button>
            <button
              type="button"
              className="boton boton--texto"
              onClick={() => {
                setPaso('curso');
                setCurso(null);
                setError('');
              }}
            >
              Cambiar de curso
            </button>
          </form>
        )}

        {paso === 'numero' && (
          <div>
            <p className="campo-cuenta__etiqueta">Hay más de un «{nombre.trim().toLowerCase()}» en tu curso</p>
            <p className="campo-cuenta__ayuda">Toca tu número. Te lo dio tu profesor o profesora.</p>
            <div className="casilla-numeros" role="group" aria-label="Tu número">
              {numeros.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="casilla-numeros__boton"
                  onClick={() => {
                    setNumero(n);
                    setPaso('pin');
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <button type="button" className="boton boton--texto" onClick={volverANombre}>
              No es mi nombre
            </button>
          </div>
        )}

        {paso === 'pin' && (
          <form onSubmit={entrar}>
            <p className="ingreso__quien">
              {nombre.trim().toLowerCase()}
              {numero ? ` ${numero}` : ''}
            </p>
            <label className="campo-cuenta">
              <span className="campo-cuenta__etiqueta">Tu PIN</span>
              <span className="campo-cuenta__ayuda">Son 4 números.</span>
              <input
                ref={campoPin}
                className="campo-cuenta__entrada campo-cuenta__entrada--pin"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                inputMode="numeric"
                type="password"
                autoComplete="off"
                maxLength={4}
              />
            </label>
            <button type="submit" className="boton boton--principal boton--ancho" disabled={ocupado || pin.length !== 4}>
              {ocupado ? 'Entrando…' : 'Entrar'}
            </button>
            <button type="button" className="boton boton--texto" onClick={volverANombre}>
              No soy yo
            </button>
          </form>
        )}

        {error && (
          <p className="aviso aviso--error" role="alert">
            {error}
          </p>
        )}
      </section>

      <p className="ingreso__pie">
        <button type="button" className="boton boton--texto" onClick={onSoyProfesor}>
          Soy profesor o profesora
        </button>
      </p>
    </main>
    </div>
  );
}
