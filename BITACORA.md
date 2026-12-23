# Bitácora de D&D Manager

## 1. Qué es
Gestor de fichas, campañas y combates con dos modos independientes: D&D 5e y Jujutsu (reglas de fans JJK 5e, a partir de documentos CC BY-NC-SA).
React 18, Vite 6, Tailwind 3 y Supabase; three.js y cannon-es solo para los dados 3D. Se publica en Vercel desde `main`: https://dndmanager131.vercel.app

- Arrancar: `npm run dev` (en `.claude/launch.json`: `dnd-jujutsu-dev`, puerto 5178)
- Probar: `npm test` (reglas, campañas y contenido, en `tests/`)
- Compilar: `npm run build`

## 2. Mapa
- `src/App.jsx`: sesión, carga y guardado, vistas de D&D. No hay router: la vista es estado.
- `src/contexto/`: `ContextoSistema` (modo y entrada), `ContextoAvisos`, `ContextoDados`, `ContextoAjustes` (preferencias; la pantalla es `components/ajustes/`).
- `src/motor/`: reglas puras de 5e. `claves.js` (`claveDe`: clase sin tildes, para las tablas).
- `src/dominio/`: lógica sin pantalla. `sistemas`, `bestiario`, `copiaFicha`, `normas` (árbol y buscador), `heroes`, `participantes` (iniciativa), `mesaCampana` (lo que se comparte con los jugadores), `ajustesMesa`, `vidaFicha`, `tiradasMesa`.
- `src/servicios/`: `canalMesa` (directo), `ajustes`, `invitacion` (enlace para unirse), `capitulosNormas`, `sinGuardar`, `imagenes`, `almacen` (`guardarLocal`).
- `src/hooks/`: `usePanelMaster` (iniciativa, los dos modos), `useMesaCampana`, `useCompartirCombate`, `useAvisosMesa`, `useVidaEnMesa`, `useReordenar` (arrastrar con ratón, dedo o teclado), `useColaGuardado`, `useBestiario`.
- `src/components/`: D&D y lo común a los dos modos: `campana/` (lista, sala del jugador, mesa de dirección), `combate/` (`ElegirParticipantes`), `heroes/`, `normas/`, `comunes/` (`Ventana`, `Pestanas`, `ProteccionFallos`, `EntradaSistema`), `dados/`.
- `src/dados3d/`: geometría, física y aspecto; la pantalla es `dados/MesaDados3D.jsx`.
- `src/escenasDnd/` y `src/jujutsu/escenas/`: pantallas de entrada.
- `src/jujutsu/`: modo Jujutsu, bajo demanda. `motor/`, `componentes/`, `personajes/`.
- `src/datos/`: conjuros, monstruos, equipo, héroes; `datos/jujutsu/` para el otro modo.
- `public/normas/{2024,2014}/`: reglamento oficial en español, un JSON por capítulo (formato en `dominio/normas.js`).
- `src/estilos/`: `mejoras.css` y `piezas.css`, con variables `--pz-*` por modo. `public/tema.js` aplica modo y ajustes antes de pintar.
- `db/esquema.sql`: referencia. `db/migraciones/`: cambios por aplicar, en orden. `vercel.json`: cabeceras y CSP.

## 3. Decisiones y convenciones
- Todo lo visible y los comentarios, en español de España. El inglés, solo como subtítulo pequeño.
- Los dos modos no se mezclan: las campañas se distinguen por `configuracion.sistema`.
- No se inventan mecánicas: mandan los documentos. En Jujutsu las fichas de combate del PDF son imágenes.
- Las normas de D&D son los SRD 5.2.1 y 5.1 en español (CC BY 4.0, con su atribución en pantalla). Los manuales completos no son libres: no se copian. Los rasgos de los héroes salen de ahí.
- Lo nuevo de una ficha va en `personajes.datos_ficha` (jsonb), sin migraciones. Lo que comparte quien dirige son filas de `reglas_personalizadas` con clave `mesa:…`.
- A qué campaña pertenece una ficha lo dice solo la columna `partida_id`, y guardar la ficha nunca la toca: así se salían los jugadores.
- Nada escribe en la cuenta sin comprobar el error; fichas, notas y bitácora pasan por `useColaGuardado`.
- Una campaña está en tres listas de `App.jsx`: se cambia siempre con `cambiarCampana`. `useBestiario` se llama solo ahí; las criaturas se distinguen por `id`.
- En directo: los canales solo avisan (tipo e id, nunca datos) y cada cliente lee con sus permisos. Además se repasa cada 40 s.
- Los jugadores no reciben cifras de las criaturas ni las ocultas (`combateParaJugadores`).
- La vida de un personaje vive en su ficha; quien dirige añade un ajuste a `datos_ficha.ajustes_mesa` y cada copia aplica los que le falten.
- Dados 3D: el número lo decide la física. Tras caer, tocar la bandeja solo marca o desmarca; lanzar, solo con el botón. Cada resultado va unido a sus dados (`clave`).
- Los perfiles los ve cualquier cuenta: ahí no se copia el nombre real de Google.
- La CSP solo permite scripts propios. Nada de `alert`/`confirm`: `useAvisos()`. En el navegador se escribe solo con `guardarLocal`.
- Las imágenes de Gojo, Higuruma y Nanami las aportó el dueño de la web (crédito en el selector de escena).
- Pantallas: sin desplazamiento lateral de 320 a 2560 px, textos sin recortar (`texto-entero`), campos de 16 px en táctil, alturas en `dvh`. Debe caber también con la letra «Muy grande».
- Una clase que no aparezca escrita en un JSX va en `mejoras.css` o `piezas.css`, no en `index.css`: Tailwind la elimina.
- Muchos archivos usan CRLF: ojo con los reemplazos por script.

## 4. Estado actual
- Todo está subido y publicado (2026-12-23), sin nada pendiente de subir. En la web real se ha comprobado sin cuenta: normas, héroes, ajustes y maldiciones, sin errores.
- Funcionan los dos modos enteros. Revisado con cuentas simuladas y de 320 a 2560 px; falta probar con móvil y cuentas de verdad.
- Quien tuviera la web abierta de antes debe recargarla: la versión vieja aún saca a los jugadores de la campaña al guardar.
- Migraciones de `db/migraciones/` SIN aplicar en Supabase. La web que las necesita ya está publicada (2026-12-23): se aplican la 1 y después la 2. La web funciona sin ellas, con límites: no se pueden sacar fichas ajenas (avisa), la bitácora se queda en el navegador y el registro falla con un nombre repetido.
- Una tarea diaria externa consulta `monstruos` para que Supabase no pause el proyecto.
- Las criaturas «visibles» las ve toda la web, no solo la campaña; las maldiciones propias viven solo en el navegador.

## 5. Próximos pasos
- Con el sí del dueño de la web: aplicar las migraciones 1 y 2.
- Probar una partida real con varias cuentas.
- Importar las 16 fichas de shikigamis y compañeros del manual de Jujutsu (son imágenes).
- Activar Web Analytics en el panel de Vercel.
- Ideas: criaturas solo para la campaña, maldiciones propias en la cuenta, dotes.

## 6. Historial
- 2026-12-23: campañas rehechas (sala del jugador, iniciativa en directo, próxima sesión, tablón, enlace de invitación) y arreglo de los jugadores que se salían. Selector de enemigos, héroes hechos y al azar, normas oficiales con buscador, ajustes, mover objetos, criaturas en directo y dados que no se lanzan sin querer. Corregidos los espacios de clérigo y paladín y 24 conjuros con la clase mal.
- 2026-12-23: entrada de D&D con tres escenas y repaso de lo online: nada se pierde ni se pisa al guardar.
- 2026-12-23: las 22 maldiciones de Jujutsu, con su ficha completa del documento.
- 2026-12-22: varios dados 3D a la vez, con suma y repetición de los elegidos.
- 2026-12-22: repaso de todas las pantallas en los dos modos.
- 2026-12-22: tiradas compartidas, daño del máster en la ficha del jugador e imágenes de personajes en Jujutsu.
- 2026-12-22: gran tanda de mejoras en los dos modos y arreglos de fichas y campañas locales.
