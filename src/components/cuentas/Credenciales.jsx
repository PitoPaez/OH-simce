// Hoja para imprimir y recortar: una tarjeta por estudiante con el código del curso, su usuario y su PIN.
export default function Credenciales({ curso, credenciales, onVolver }) {
  return (
    <div className="credenciales">
      <div className="credenciales__barra no-imprimir">
        <button type="button" className="boton boton--principal" onClick={() => window.print()}>
          Imprimir
        </button>
        <button type="button" className="boton boton--texto" onClick={onVolver}>
          Volver
        </button>
        <p className="texto-suave">Recorta cada tarjeta y entrégasela solo a su dueño. No la dejes a la vista.</p>
      </div>
      <div className="credenciales__hoja">
        {credenciales.map((c) => {
          // "ignacio aguilar 2" -> nombre "ignacio aguilar" y número 2 (el número se elige en una casilla).
          const [, nombre, numero] = c.usuarioParaEntrar.match(/^(.*?)(?: (\d+))?$/);
          return (
          <article key={c.idEstudiante} className="credencial">
            <p className="credencial__titulo">OH Simce · 4° básico {curso.letra} {curso.anio}</p>
            <p>
              <span className="credencial__etiqueta">Código del curso</span>
              <span className="credencial__dato">{curso.codigoAcceso}</span>
            </p>
            <p>
              <span className="credencial__etiqueta">Tu nombre de usuario</span>
              <span className="credencial__dato">{nombre}</span>
            </p>
            {numero && (
              <p>
                <span className="credencial__etiqueta">Tu número</span>
                <span className="credencial__dato">{numero}</span>
              </p>
            )}
            <p>
              <span className="credencial__etiqueta">Tu PIN</span>
              <span className="credencial__dato credencial__dato--pin">{c.pin}</span>
            </p>
          </article>
          );
        })}
      </div>
    </div>
  );
}
