import { useState } from 'react';
import { iniciarSesion } from '../services/authService.js';
import '../portal.css';

// Una sola entrada para estudiantes, profesores y administradores: el rol sale del token.
export default function Login({ aviso, onEntrar, onInvitado }) {
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento) {
    evento.preventDefault();
    if (!nombreUsuario.trim() || !contrasena) {
      setError('Escribe tu usuario y tu contraseña.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      onEntrar(await iniciarSesion(nombreUsuario.trim(), contrasena));
    } catch (e) {
      setError(e.message);
      setEnviando(false);
    }
  }

  return (
    <main className="pagina login">
      <p className="marca">
        OH Simce <span>Matemática 4° básico</span>
      </p>
      <form className="tarjeta login__tarjeta" onSubmit={entrar} noValidate>
        <h1>Entrar</h1>
        {aviso && <p className="mensaje mensaje--aviso">{aviso}</p>}

        <label className="dato">
          <span>Usuario</span>
          <input
            value={nombreUsuario}
            onChange={(e) => setNombreUsuario(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck="false"
            autoFocus
          />
        </label>

        <label className="dato">
          <span>Contraseña</span>
          <span className="dato__con-boton">
            <input
              type={verContrasena ? 'text' : 'password'}
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              autoComplete="current-password"
            />
            <button type="button" className="boton boton--texto" onClick={() => setVerContrasena(!verContrasena)}>
              {verContrasena ? 'Ocultar' : 'Mostrar'}
            </button>
          </span>
        </label>

        {error && (
          <p className="mensaje mensaje--error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="boton boton--principal login__entrar" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="login__ayuda">¿No tienes cuenta o se te olvidó la contraseña? Pídesela a tu profesor.</p>
      </form>

      <div className="login__invitado">
        <button type="button" className="boton boton--texto" onClick={onInvitado}>
          Practicar sin cuenta
        </button>
        <span>Puedes practicar igual, pero tu avance no le llega a tu profesor.</span>
      </div>
    </main>
  );
}
