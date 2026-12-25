# Bitácora de D&D Manager

## 1. Qué es
Gestor de fichas, campañas y combates con dos modos independientes: D&D 5e y Jujutsu (reglas de fans, documentos CC BY-NC-SA).
React 18, Vite 6, Tailwind 3 y Supabase; three.js y cannon-es para los dados 3D. Se publica en Vercel desde `main`: https://dndmanager131.vercel.app

- Arrancar: `npm run dev` (en `.claude/launch.json`: `dnd-jujutsu-dev`, puerto 5178)
- Probar: `npm test`
- Compilar: `npm run build`

## 2. Mapa
- `src/App.jsx`: sesión, carga y guardado, vistas de D&D. No hay router: la vista es estado.
- `src/contexto/`: `ContextoSistema` (modo y entrada), `ContextoAvisos`, `ContextoDados`, `ContextoAjustes`.
- `src/motor/`: reglas puras de 5e. `efectos`: contador de turnos, en los dos modos.
- `src/dominio/`: lógica sin pantalla. `historias` (árbol de decisiones), `mundo` (misiones, PNJ, facciones y sucesos), `plantillas`, `generadores`, `campanaNueva` (asistente, copia y archivo), `objetos` (bolsa y entregas), `sonidos`, `historialFicha`, `hoja` (imprimir), `mesaCampana` (lo que ven los jugadores), `participantes` (iniciativa), `ajustesMesa`…
- `src/servicios/`: `canalMesa` (directo), `ambiente` (qué suena), `sonidosPropios` (audios de cada uno, en su navegador), `copiaTotal`, `biblioteca`, `errores` (`faltaEnLaBase`), `almacen` (`guardarLocal`)…
- `src/hooks/`: `usePanelMaster` (iniciativa), `useDireccion` y `useMundo` (lo de quien dirige, en los dos modos), `useMesaCampana` (incluye `useCharla`), `useAvisosMesa`, `useVidaEnMesa`, `useTiradasMesa`, `useColaGuardado`…
- `src/components/`: D&D y lo común a los dos modos: `historias/` (árbol, editor, dirigir, votar), `mundo/` (escritorio, generadores, ambiente, entregas), `ficha/` (aspecto, bolsa, camino de clase, cambios, imprimir), `campana/` (lista, asistente, sala del jugador, mesa de dirección, charla), `combate/`, `creador-personaje/`, `heroes/`, `normas/`, `ajustes/`, `guia/`, `comunes/` (`Ventana`, `Pestanas`, `CampoVivo`, `Biblioteca`; `FotoRetrato` y `Encuadre` para toda imagen), `dados/`.
- `src/dados3d/`: dados con física. `src/escenasDnd/` y `src/jujutsu/escenas/`: entradas.
- `src/jujutsu/`: modo Jujutsu, bajo demanda. `motor/` (`propias`: técnica, raza, clase y trasfondo propios; `clase`: rasgos por nivel; `enJuego`: usar un rasgo), `componentes/` (`taller/`, `mesa/`), `personajes/`.
- `src/datos/`: contenido de D&D y plantillas de campaña; `datos/jujutsu/` para el otro modo.
- `public/normas/{2024,2014}/`: reglamento oficial, un JSON por capítulo (`dominio/normas.js`).
- Guía de uso: textos en `src/datos/guia.js`, enlace y aviso en `servicios/guia.js`, capturas en `public/guia/{dnd,jujutsu}/<toma>-{e|m}.webp` (ordenador y móvil) con sus números en `datos/guiaImagenes.json`.
- `src/estilos/`: uno por zona (`piezas`, `mundo`, `ficha`, `charla`, `taller`…), con variables `--pz-*` por modo; `acentos.css` cambia el color de la web o de una ficha. `public/tema.js` aplica modo y ajustes antes de pintar.
- `db/esquema.sql`: referencia. `db/migraciones/`: cambios de la base (las 3, aplicadas). `vercel.json`: cabeceras y CSP.

## 3. Decisiones y convenciones
- Lo visible y los comentarios, en español de España. El inglés, solo como subtítulo pequeño.
- Los dos modos no se mezclan: las campañas se distinguen por `configuracion.sistema`.
- No se inventan mecánicas: mandan los documentos. Lo que crea cada jugador es libre: el «repaso con el manual» avisa, nunca bloquea.
- Los rasgos de clase no se guardan en la ficha: salen de `rasgosDeClase` según el nivel; solo se guarda lo elegido y lo gastado.
- Compartir una técnica es `tecnica_compartida` en la ficha; la respuesta de quien dirige es una fila `mesa:tecnica:…` con la huella de lo que vio, y si la técnica cambia vuelve a revisión.
- El mundo de quien dirige vive en `partidas.bitacora`, que los jugadores no reciben; lo público se copia sin notas a filas `mesa:…`. Las consecuencias de una decisión se deshacen al volver atrás.
- El ambiente se genera sin archivos. Los audios que añade cada uno se quedan en su IndexedDB (en la base no caben): a la mesa solo van nombre y huella, y a un jugador le suena si tiene el mismo.
- El voto, lo que se ofrece y lo recogido van en la ficha de cada jugador: es lo único que puede escribir.
- Lo que llega de un archivo o de la biblioteca pasa por `leerHistoria`, `leerMundo` o `leerTecnica`.
- No se hacen, por decisión del usuario: mapas interactivos, modo claro/oscuro ni asistente de IA.
- Una maldición propia es una fila de `monstruos` con `fuente: 'jujutsu'`; el bestiario de D&D las aparta.
- Las normas de D&D son los SRD 5.2.1 y 5.1 (CC BY 4.0, con atribución). En los perfiles, que ve cualquier cuenta, no va el nombre real.
- Lo nuevo de una ficha va en `personajes.datos_ficha` (jsonb), sin migraciones. Lo que comparte quien dirige son filas de `reglas_personalizadas` con clave `mesa:…`.
- A qué campaña pertenece una ficha lo dice solo la columna `partida_id`, y guardar la ficha nunca la toca: así se salían los jugadores.
- Nada escribe en la cuenta sin comprobar el error; fichas, notas y bitácora pasan por `useColaGuardado`.
- Una campaña está en tres listas de `App.jsx`: se cambia siempre con `cambiarCampana`. `useBestiario` se llama solo ahí; las criaturas se distinguen por `id`.
- En directo: los canales solo avisan (tipo e id, nunca datos) y cada cliente lee con sus permisos. Canal `mesa:` por campaña y `cuenta:` entre los dispositivos de una persona.
- Los jugadores no reciben cifras de las criaturas ni las ocultas (`combateParaJugadores`).
- La vida de un personaje vive en su ficha; quien dirige añade un ajuste a `datos_ficha.ajustes_mesa` y cada copia aplica los que le falten. Los turnos de la ficha bajan igual, con un id fijo por combate y ronda para que dos aparatos cuenten uno.
- El retrato guarda `avatar_foco` (qué no se corta) y `avatar_fecha`: la mesa solo vuelve a pedir la foto si cambia la fecha.
- La CSP solo permite scripts propios. Nada de `alert`/`confirm`: `useAvisos()`. En el navegador se escribe solo con `guardarLocal`.
- Pantallas: sin desplazamiento lateral de 320 a 2560 px, textos sin recortar (`texto-entero`), campos de 16 px en táctil, alturas en `dvh`. También con la letra «Muy grande».
- La guía se lee sin cuenta y se enlaza con `/?guia=capitulo&modo=jujutsu`. Capturas de cuentas simuladas, sin ilustraciones ajenas. Si cambia una pantalla, se cambian su texto y sus dos capturas; lo vigila `tests/guia.test.js`.
- Una clase que no aparezca en un JSX no va en `index.css`: Tailwind la quita. Muchos archivos usan CRLF.

## 4. Estado actual
- Todo lo del historial está publicado. Revisado con cuentas simuladas.
- Migraciones 1, 2 y 3 aplicadas en Supabase; la 3 trae la charla y la biblioteca. A una campaña solo se entra con `unirse_a_partida_por_codigo`, y cada cuenta ve solo las suyas.
- Una tarea diaria externa evita que Supabase se pause.
- Las criaturas «visibles» las ve toda la web, no solo la campaña (cambiarlo toca la base).

## 5. Próximos pasos
- Probar una partida real con varios móviles.
- Pasar las 16 fichas de shikigamis y compañeros del manual (son imágenes).
- Activar Web Analytics en el panel de Vercel.

## 6. Historial
- 2026-12-25: guía de uso con capturas y ejemplos, en los dos modos.
- 2026-12-24: migración 3 aplicada: charla y biblioteca activas.
- 2026-12-24: sonidos propios para el ambiente.
- 2026-12-24: historias con decisiones, mundo, asistente, escritorio, generadores, ambiente, entregas, charla y biblioteca.
- 2026-12-23: encuadre de las imágenes y turnos que bajan solos.
- 2026-12-23: rasgos de clase de Jujutsu, turnos y técnicas compartidas.
- 2026-12-23: taller de técnicas, raza, clase, trasfondo y armas propias en Jujutsu.
- 2026-12-23: creador de personajes rehecho; monstruos de las normas al bestiario.
- 2026-12-23: tiradas para toda la mesa y equipo de Jujutsu.
- 2026-12-23: datos de las herramientas malditas y ventaja en 3D.
