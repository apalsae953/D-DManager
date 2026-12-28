# Bitácora de D&D Manager

## 1. Qué es
Fichas, campañas y combates con tres modos: D&D 5e, Jujutsu (de fans, CC BY-NC-SA) y Tierra Media. Star Wars, anunciado.
React 18, Vite 6, Tailwind 3 y Supabase; three.js y cannon-es para los dados y las animaciones 3D. Se publica en Vercel desde `main`: https://veintenatural.vercel.app

- Arrancar: `npm run dev` (`dnd-jujutsu-dev`, puerto 5178)
- Probar: `npm test`
- Compilar: `npm run build`
- Rehacer los modelos 3D: `node scripts/modelos.mjs` (necesita `sculta`). Los héroes del umbral, con Blender: `blender -b --factory-startup -P scripts/heroes.py -- maga paladin enano exploradora`
- Rehacer los datos y siluetas de la Bichopedia: `node scripts/bichopedia.mjs`

## 2. Mapa
- `src/App.jsx`: sesión, carga y guardado, vistas de D&D. No hay router: la vista es estado.
- `src/contexto/`: `ContextoSistema` (modo y entrada), `ContextoAvisos`, `ContextoDados`, `ContextoAjustes`.
- `src/motor/`: reglas puras de 5e; `efectos` (turnos) sirve a todos los modos.
- `src/dominio/`: lógica sin pantalla: `historias`, `mundo`, `generadores`, `objetos` (bolsa y entregas), `hoja` (imprimir), `mesaCampana` (lo que ven los jugadores), `participantes` (iniciativa)…
- `src/servicios/`: `canalMesa` (directo), `ambiente`, `sonidosPropios` e `imagenesEntrada` (en IndexedDB, con `cajonLocal`), `copiaTotal`, `biblioteca`…
- `src/hooks/`: `usePanelMaster` (iniciativa), `useDireccion` y `useMundo` (lo de quien dirige), `useMesaCampana`, `useColaGuardado`…
- `src/components/`: D&D y lo común, una carpeta por zona. En `comunes/`: `Ventana`, `Pestanas`, `CampoVivo`, `Biblioteca`; `FotoRetrato` y `Encuadre` para toda imagen.
- Bichopedia (en «Bestiario»): datos en `src/datos/bichopedia/`, lógica en `dominio/`, pantalla en `components/bichopedia/` (`ZonaBestiario` la junta con «Mi bestiario») y siluetas en `public/bichopedia/`.
- `components/comunes/StarWarsProximamente`: su anuncio, desde el menú de modos; «atrás» lo cierra.
- `src/dados3d/`: dados con física. `src/escenasDnd/` y `src/jujutsu/escenas/`: entradas en 2D, de reserva.
- `src/piezas3d/`: animaciones 3D, bajo demanda: `modelos/`, `escenas/` (`cielo` y `decorado`, compartidos), `contraluz` (telas, filo de luz y bruma), `Pieza3D` (en una pantalla), `Momentos` (a pantalla completa, con `lanzarMomento`) y `entradas.js` (qué entradas van en 3D y sus `miniaturas/`).
- `src/jujutsu/`: modo Jujutsu, bajo demanda: `motor/` (`propias`, `clase`, `enJuego`), `componentes/` (`taller/`, `mesa/`), `personajes/`.
- `src/tierramedia/`: modo Tierra Media, bajo demanda: `motor/`, `componentes/` (`paneles/` de la ficha, `mesa/`, `compendio/`), `hooks/`, `escenas/`, `fotos/`.
- `src/datos/`: contenido de D&D y plantillas de campaña; `jujutsu/` y `tierramedia/`, para los otros.
- Guía de uso: textos en `src/datos/guia.js` y `guiaTierraMedia.js`; capturas en `public/guia/<modo>/<toma>-{e|m}.webp`, con sus números en `datos/guiaImagenes.json`; `leyenda` explica iconos y siglas.
- `src/estilos/`: uno por zona, con variables `--pz-*` por modo; `acentos.css` cambia el color. `public/tema.js` aplica modo y ajustes antes de pintar.
- `db/esquema.sql`: referencia. `db/migraciones/`: las 4, aplicadas. `vercel.json`: cabeceras y CSP.

## 3. Decisiones y convenciones
- Todo en español de España; el inglés, solo de subtítulo.
- Los modos no se mezclan: las campañas se distinguen por `configuracion.sistema`.
- No se inventan mecánicas: mandan los documentos. Lo que crea cada jugador es libre: el «repaso con el manual» solo avisa.
- Técnica compartida: en la ficha (`tecnica_compartida`); la respuesta, en `mesa:tecnica:…`.
- El mundo de quien dirige vive en `partidas.bitacora`, que no reciben los jugadores; lo público, en filas `mesa:…`.
- Imágenes de la entrada: en la cuenta, una por modo; las demás, en el navegador.
- Un jugador solo escribe en su ficha: ahí van su voto, lo ofrecido y lo recogido.
- Lo que llega de un archivo o de la biblioteca pasa por `leerHistoria`, `leerMundo` o `leerTecnica`.
- Por decisión del usuario no hay mapas interactivos, modo claro/oscuro ni asistente de IA.
- Maldiciones y adversarios propios son filas de `monstruos` con `fuente` `jujutsu` o `tierramedia`; el bestiario de D&D los aparta.
- Normas de D&D: SRD 5.2.1 y 5.1 (CC BY 4.0), en `public/normas/`. En los perfiles, públicos, no va el nombre real.
- Lo nuevo de una ficha va en `personajes.datos_ficha` (jsonb), sin migraciones. Lo que comparte quien dirige son filas de `reglas_personalizadas` con clave `mesa:…`.
- A qué campaña pertenece una ficha lo dice solo la columna `partida_id`; guardar la ficha nunca la toca.
- Nada escribe en la cuenta sin comprobar el error; fichas, notas y bitácora pasan por `useColaGuardado`; las campañas, por `cambiarCampana`.
- Los canales en directo solo avisan (tipo e id); cada cliente lee con sus permisos.
- Los jugadores no reciben cifras de las criaturas ni las ocultas (`combateParaJugadores`).
- La vida de un personaje vive en su ficha; quien dirige añade un ajuste a `datos_ficha.ajustes_mesa` y cada copia aplica los que le falten.
- La CSP solo permite scripts propios. Nada de `alert`/`confirm`: `useAvisos()`. En el navegador se escribe solo con `guardarLocal`.
- Pantallas: sin desplazamiento lateral de 320 a 2560 px, textos sin recortar (`texto-entero`), campos de 16 px en táctil, alturas en `dvh`; también con letra «Muy grande».
- Guía: se enlaza con `/?guia=capitulo&modo=jujutsu`; capturas sin ilustraciones ajenas. Si cambia una pantalla, cambian su texto y sus dos capturas; los números no tapan lo que señalan.
- Tierra Media: cifras del manual de Free League (comercial) con redacción propia; cada ficha dice su página. Imágenes: solo las cuatro que dio el usuario, recortadas. La compañía: fila `mesa:compania`.
- Bichopedia: no es un modo. Cada criatura dice su colaboración y el origen de sus cifras (`PROCEDENCIAS`). Textos propios, sin prosa ni arte ajenos; medidas en pies. Siluetas de game-icons.net (CC BY 3.0) y propias (`…-propio`); OGL en `public/licencias/`.
- «Fichar» una criatura guarda su resumen en `partidas.bitacora.fichados`, privado.
- Star Wars no entra en `SISTEMAS` hasta tener contenido (libros anunciados para 2027).
- Animaciones 3D: diseño propio, nunca copias de películas o anime. Respetan los ajustes; si fallan o tardan más de 2,6 s, queda el 2D. `Motor` espera a `compileAsync` para no parar la página. El título tapa el tercio de abajo. Si cambia una entrada, rehacer su miniatura.
- Una clase que no esté en un JSX no va en `index.css`: Tailwind la quita. Hay archivos en CRLF.

## 4. Estado actual
- **Bichopedia (608 criaturas), su Guía, anuncio de Star Wars, Tierra Media y animaciones 3D: publicados el 2026-12-28.** Pasan los tests y compilan. Sin probar: un móvil real (ni «El umbral»), la Bichopedia con cuenta y el crítico de D&D desde la ficha. La portada de Jujutsu sigue en 2D.
- `biblioteca` e `imagenes_entrada` solo admiten `dnd` y `jujutsu`: en Tierra Media las imágenes de entrada se quedan en el navegador (`cabeEnCuenta`).
- A una campaña solo se entra con `unirse_a_partida_por_codigo`.

## 5. Próximos pasos
- Tierra Media está en la web por decisión del usuario; manual, marca e imágenes son ajenos: en Android, fuera, como Jujutsu. El PDF de Minecraft es de uso personal, no comercial.
- Migración para que `biblioteca` e `imagenes_entrada` admitan `tierramedia`.
- Probar una partida con cuentas y móviles reales. Web Analytics.

## 6. Historial
- 2026-12-28: héroes de «El umbral» esculpidos de nuevo, a contraluz y con sombras; el 3D monta antes.
- 2026-12-28: la Guía explica cifras, cromos e iconos.
- 2026-12-28: animaciones y entradas en 3D; Bichopedia; Star Wars, anunciado; Tierra Media con el manual.
- 2026-12-27: tercer modo, Tierra Media.
- 2026-12-25: imágenes propias en la entrada; guía de uso y dirección nueva.
- 2026-12-24: historias, mundo y biblioteca.
