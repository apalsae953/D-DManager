import { useState } from 'react';
import { supabase } from '../../supabaseClient';
import { Eye, EyeOff } from 'lucide-react';
import { useSistema } from '../../contexto/ContextoSistema.jsx';
import { LogoSistema } from '../comunes/LogoSistema.jsx';
import { SISTEMA_JUJUTSU, SISTEMA_TIERRA_MEDIA } from '../../dominio/sistemas.js';
import { Escena } from '../../jujutsu/escenas/LienzoEscena.jsx';
import { usePreferenciaEscena } from '../../jujutsu/escenas/preferencia.js';
import { FOTOS } from '../../tierramedia/escenas/fotos.js';

// El acceso es común a los tres sistemas (misma cuenta y misma sesión de
// Supabase), así que lo único que cambia entre modos es la presentación.
const ESTILOS = {
  dnd: {
    tarjeta: 'border-white/10 bg-stone-900',
    titulo: 'mb-1 text-center font-cinzel text-2xl font-bold text-sangre-500',
    subtitulo: 'text-stone-500',
    etiqueta: 'mb-1 block text-sm font-medium text-stone-400',
    campo:
      'w-full rounded-lg border border-white/10 bg-stone-950 px-4 py-2 text-stone-200 transition-colors focus:border-sangre-500 focus:outline-none',
    campoConIcono:
      'w-full rounded-lg border border-white/10 bg-stone-950 py-2 pl-4 pr-10 text-stone-200 transition-colors focus:border-sangre-500 focus:outline-none',
    boton:
      'w-full rounded-lg bg-sangre-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-sangre-500 disabled:opacity-50',
    botonGoogle:
      'flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2 font-semibold text-stone-900 transition-colors hover:bg-stone-200 disabled:opacity-50',
    enlace: 'text-sm text-stone-400 transition-colors hover:text-white',
    separador: 'bg-stone-900 px-2 text-stone-500',
    ojo: 'absolute right-3 top-2.5 text-stone-500 transition-colors hover:text-stone-300',
    kanji: null,
  },
  jujutsu: {
    tarjeta: 'jj-placa-solida jj-placa-energia border-maldito-500/25',
    titulo: 'jj-titulo mb-1 text-center text-2xl',
    subtitulo: 'text-[color:var(--jj-tinta-tenue)]',
    etiqueta: 'jj-etiqueta mb-1.5 block',
    campo: 'jj-input',
    campoConIcono: 'jj-input pr-10',
    boton: 'jj-btn-primario w-full py-2.5',
    botonGoogle: 'jj-btn w-full py-2.5',
    enlace: 'text-sm text-[color:var(--jj-tinta-tenue)] transition-colors hover:text-[color:var(--jj-tinta)]',
    separador: 'bg-[color:var(--jj-carbon)] px-2 text-[color:var(--jj-tinta-tenue)]',
    ojo: 'absolute right-3 top-2.5 text-[color:var(--jj-tinta-tenue)] transition-colors hover:text-white',
    kanji: '呪術',
  },
  tierramedia: {
    tarjeta: 'tm-placa !bg-[#111814]/90 border-[color:var(--pz-borde)]',
    titulo: 'mb-1 text-center text-3xl',
    subtitulo: 'text-[color:var(--pz-tinta-2)]',
    etiqueta: 'mb-1 block text-sm font-bold',
    campo: 'pz-campo w-full',
    campoConIcono: 'pz-campo w-full !pr-10',
    boton: 'pz-btn es-fuerte w-full justify-center !py-2.5',
    botonGoogle: 'pz-btn w-full justify-center !py-2.5',
    enlace: 'text-sm text-[color:var(--pz-tinta-2)] transition-colors hover:text-[color:var(--pz-tinta)]',
    separador: 'bg-[#121915] px-2 text-[color:var(--pz-tinta-2)]',
    ojo: 'absolute right-3 top-2.5 text-[color:var(--pz-tinta-2)] transition-colors hover:text-[color:var(--pz-tinta)]',
    kanji: null,
  },
};

const TEXTOS = {
  dnd: { alta: 'Crear Nuevo Usuario', entrar: 'Acceder a D&D Manager', ejemplo: 'Ej: Gandalf' },
  jujutsu: { alta: 'Alta en el archivo', entrar: 'Acceso al Archivo', ejemplo: 'Ej: Gojo' },
  tierramedia: { alta: 'Una silla más', entrar: 'Pasa y siéntate', ejemplo: 'Ej: Gandalf' },
};

// La escena elegida para Jujutsu preside también el acceso, muy atenuada para
// que el formulario se lea sin esfuerzo.
function FondoEscena() {
  const { escena, imagen, encuadre } = usePreferenciaEscena();
  return (
    <div className="fondo-escena" aria-hidden="true">
      <Escena escena={escena} imagen={imagen} encuadre={encuadre} fps={30} />
    </div>
  );
}

export function Login({ onModoLocal, onVerGuia, invitado }) {
  const { sistema } = useSistema();
  const esJujutsu = sistema === SISTEMA_JUJUTSU;
  const estilos = ESTILOS[sistema];
  const textos = TEXTOS[sistema];

  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Convertimos el usuario en un email falso para que Supabase lo acepte
  const getFakeEmail = (user) => `${user.trim().toLowerCase().replace(/\s+/g, '')}@dndmanager.com`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    if (!username.trim()) {
      setError("El nombre de usuario no puede estar vacío");
      setLoading(false);
      return;
    }

    const email = getFakeEmail(username);

    if (isRegistering) {
      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden");
        setLoading(false);
        return;
      }
      if (password.length < 6) {
        setError("La contraseña debe tener al menos 6 caracteres");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: username
          }
        }
      });

      if (error) {
        if (error.message.includes("already registered") || error.message.includes("User already exists")) {
          setError("Ese nombre de usuario ya existe. Por favor, elige otro.");
        } else {
          setError("Error al registrar: " + error.message);
        }
      } else {
        if (data.session) {
          // Auto login exitoso
        } else {
          // Si auto login está desactivado o requiere confirmación (aunque los .local no pueden confirmar)
          setSuccessMsg('¡Usuario creado correctamente! Ahora inicia sesión.');
          setIsRegistering(false);
          setPassword('');
          setConfirmPassword('');
        }
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          setError("Usuario o contraseña incorrectos");
        } else {
          setError("Error al iniciar sesión: " + error.message);
        }
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="relative flex min-h-[85svh] flex-col items-center justify-center px-4">
      {esJujutsu && <FondoEscena />}
      {sistema === SISTEMA_TIERRA_MEDIA && (
        <div className="tm-guardianes" aria-hidden="true">
          <img src={FOTOS.gandalf.imagen} alt="" />
          <img src={FOTOS.sauron.imagen} alt="" />
        </div>
      )}
      <div className="relative mb-6 logo-centrado">
        <LogoSistema />
      </div>

      <div className={`relative w-full max-w-md overflow-hidden rounded-xl border p-8 shadow-2xl ${estilos.tarjeta}`}>
        {estilos.kanji && (
          <span aria-hidden="true" className="jj-kanji absolute -right-3 -top-9 text-[7rem] font-bold text-white/[0.035]">
            {estilos.kanji}
          </span>
        )}

        <div className="relative">
          <h2 className={estilos.titulo}>
            {isRegistering ? textos.alta : textos.entrar}
          </h2>
          <p className={`mb-6 text-center text-xs ${estilos.subtitulo}`}>
            La misma cuenta sirve para los tres modos.
          </p>

          {invitado && !error && !successMsg && (
            <p className="mb-4 rounded border border-emerald-500/50 bg-emerald-900/40 p-3 text-center text-sm text-emerald-100">
              Te han invitado a una campaña. Entra o crea tu cuenta y pasarás directamente a ella.
            </p>
          )}

          {error && (
            <div className="mb-4 rounded border border-red-500/50 bg-red-900/40 p-3 text-center text-sm text-red-200">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 rounded border border-emerald-500/50 bg-emerald-900/40 p-3 text-center text-sm text-emerald-200">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={estilos.etiqueta} htmlFor="login-usuario">
                Nombre de Usuario
              </label>
              <input
                id="login-usuario"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={estilos.campo}
                placeholder={textos.ejemplo}
                required
              />
            </div>

            <div>
              <label className={estilos.etiqueta} htmlFor="login-clave">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="login-clave"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={estilos.campoConIcono}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className={estilos.ojo}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {isRegistering && (
              <div>
                <label className={estilos.etiqueta} htmlFor="login-repetir">
                  Repetir Contraseña
                </label>
                <div className="relative">
                  <input
                    id="login-repetir"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={estilos.campoConIcono}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            )}

            <div className="pt-4">
              <button type="submit" disabled={loading} className={estilos.boton}>
                {loading ? 'Cargando...' : isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión'}
              </button>
            </div>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError(null);
                  setSuccessMsg(null);
                  setPassword('');
                  setConfirmPassword('');
                }}
                className={estilos.enlace}
              >
                {isRegistering ? '¿Ya tienes un usuario? Inicia sesión' : '¿No tienes usuario? Regístrate aquí'}
              </button>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className={estilos.separador}>O continuar con</span>
              </div>
            </div>

            <button type="button" onClick={handleGoogleLogin} disabled={loading} className={estilos.botonGoogle}>
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Google
            </button>

            <div className="mt-8 border-t border-white/5 pt-6 text-center">
              <button type="button" onClick={onModoLocal} className={`${estilos.enlace} font-semibold`}>
                Continuar en Modo Local (Sin sincronización)
              </button>
              <button type="button" onClick={onVerGuia} className={`${estilos.enlace} mt-4 block w-full`}>
                ¿Qué se puede hacer aquí? Mira la guía
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
