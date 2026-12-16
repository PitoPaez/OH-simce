import { useState } from 'react';
import { entrarProfesor } from '../../services/profesorService.js';
import './cuentas.css';

export default function IngresoProfesor({ onEntrar, onVolver }) {
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function entrar(evento) {
    evento.preventDefault();
    setError('');
    setOcupado(true);
    try {
      const sesion = await entrarProfesor(usuario.trim(), contrasena);
      if (sesion.usuario.rol !== 'PROFESOR') {
        setError('Esta pestaña es para profesores. Tu cuenta es de otro tipo.');
        return;
      }
      onEntrar(sesion);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
      setContrasena('');
    }
  }

  return (
    <main className="pagina ingreso">
      <header className="ingreso__encabezado">
        <p className="marca">
          OH Simce <span>Profesores</span>
        </p>
        <h1>Ingreso del profesor</h1>
      </header>

      <form className="tarjeta-cuenta" onSubmit={entrar}>
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Nombre de usuario</span>
          <input
            className="campo-cuenta__entrada"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            autoFocus
          />
        </label>
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Contraseña</span>
          <input
            className="campo-cuenta__entrada"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="boton boton--principal boton--ancho" disabled={ocupado || !usuario || !contrasena}>
          {ocupado ? 'Entrando…' : 'Entrar'}
        </button>
        {error && (
          <p className="aviso aviso--error" role="alert">
            {error}
          </p>
        )}
      </form>

      <p className="ingreso__pie">
        <button type="button" className="boton boton--texto" onClick={onVolver}>
          Volver al ingreso de estudiantes
        </button>
      </p>
    </main>
  );
}
