# Bitácora de D&D Manager

## 1. Qué es
Gestor de fichas, campañas y combates con dos modos independientes: D&D 5e y Jujutsu (reglas de fans JJK 5e, a partir de documentos CC BY-NC-SA).
React 18, Vite 6, Tailwind 3 y Supabase; three.js y cannon-es solo para los dados 3D. Se publica en Vercel desde `main`: https://dndmanager131.vercel.app

- Arrancar: `npm run dev` (en `.claude/launch.json`: `dnd-jujutsu-dev`, puerto 5178)
- Probar: `npm test`
- Compilar: `npm run build`

## 2. Mapa
- `src/App.jsx`: sesión, carga y guardado, vistas de D&D. No hay router: la vista es estado.
- `src/contexto/`: `ContextoSistema` (modo activo y entrada), `ContextoAvisos` (avisos y confirmaciones), `ContextoDados` (tiradas e historial).
- `src/motor/`: reglas puras de 5e. `dados.js` (notación y tiradas), `estadoCombate.js` (daño, descansos, muerte).
- `src/dominio/`: `sistemas.js` (qué ficha o campaña es de cada modo), `copiaFicha.js` (exportar e importar), `busqueda.js`, `ajustesMesa.js` y `vidaFicha.js` (daño y cura que manda el máster), `tiradasMesa.js` (tirada ↔ fila de la base de datos).
- `src/servicios/canalMesa.js`: canal en directo de cada campaña.
- `src/hooks/`: `useTiradasFicha` (tiradas con condiciones aplicadas), `usePanelMaster` (iniciativa, la usan los dos modos), `useVidaEnMesa` (vida entre iniciativa y fichas), `useTiradasMesa` (tiradas compartidas), `useGuardadoAutomatico`.
- `src/dados3d/`: `formas.js` (geometría y numeración, sin gráficos), `fisica.js`, `apariencia.js`, `bandeja.js`, `EscenaDados.js`. La pantalla es `components/dados/MesaDados3D.jsx`, cargada bajo demanda.
- `src/components/`: D&D. Compartidos con Jujutsu: `combate/` (`EstadoCombate`, `FilaIniciativa`), `dados/`, `comunes/` (buscador, importar, emblema de clase).
- `src/jujutsu/`: modo Jujutsu, cargado bajo demanda. `motor/`, `componentes/`, `escenas/` (fondos animados en canvas) y `personajes/` (imágenes de Gojo, Higuruma y Nanami).
- `src/datos/`: conjuros, monstruos, equipo, condiciones; `datos/jujutsu/` para el otro modo.
- `src/estilos/mejoras.css`: estilos de dados, combate, buscador, escenas y rastreador, con variables `--pz-*` por modo.
- `public/tema.js`: pone `data-sistema` antes de pintar.
- `db/esquema.sql`: esquema de referencia. `vercel.json`: cabeceras de seguridad y CSP.
- `tests/motor.test.js`: pruebas del motor.

## 3. Decisiones y convenciones
- Todo lo visible y los comentarios, en español de España. El nombre original en inglés solo como subtítulo pequeño.
- Los dos modos no se mezclan: las campañas se distinguen por `configuracion.sistema`.
- Los documentos de reglas son la fuente: no se inventan mecánicas.
- La base de datos real tiene columnas que `db/esquema.sql` no recoge. Lo nuevo de una ficha va en `personajes.datos_ficha` (jsonb), sin migraciones.
- La CSP solo permite scripts propios: nada de scripts en línea, `eval` ni WebAssembly.
- Nada de `alert`/`confirm`: se usa `useAvisos()`.
- Las imágenes de Gojo, Higuruma y Nanami las aportó el dueño de la web y son de los autores de la serie (crédito en el selector de escena). Para retirarlas: `src/jujutsu/personajes/` y `escenas/personajes.js`. Los fondos animados son propios.
- En directo sin tocar la base de datos: el canal `mesa:<id>` solo avisa de que hay algo nuevo (tipo e id, nunca datos) y cada cliente lo lee con sus permisos.
- La vida de un personaje vive en su ficha; la iniciativa solo la enseña. El máster no pisa la ficha: añade un ajuste a `datos_ficha.ajustes_mesa` (se guardan los 15 últimos) y cada copia aplica los que le falten. Por eso no se pierden golpes simultáneos.
- En los dados 3D el número lo decide la física, no un número al azar. Un gesto flojo se refuerza para que no se pueda elegir cara.
- Las tiradas aplican solas las condiciones activas (ventaja, desventaja, agotamiento).
- La iniciativa de cada modo se guarda en el navegador, no en Supabase.
- Muchos archivos usan CRLF: ojo con los reemplazos por script.

## 4. Estado actual
- En producción (`main`): todo lo anterior. Los dos modos, campañas, bestiario, dados, estado de combate, escenas, buscador, copias de fichas, tiradas compartidas, vida enlazada con la iniciativa y dados 3D.
- Probado con un máster y dos jugadores simulados sobre una base de datos de mentira. Falta probarlo con cuentas reales a la vez.
- El paquete principal pesa 1,19 MB (322 kB comprimido): se puede repartir mejor. Los dados 3D van aparte (181 kB comprimido).

## 5. Próximos pasos
- Probar una partida real con varias cuentas.
- Activar Web Analytics en el panel de Vercel.
- Ideas: dotes, tablas de clase de Jujutsu, cargar bajo demanda bestiario y panel del máster.

## 6. Historial
- 2026-12-22: tiradas compartidas con la mesa (con opción secreta), el daño del máster baja la vida en la ficha del jugador, imágenes de personajes en Jujutsu y dados 3D que se cogen y se lanzan. Todo publicado.
- 2026-12-22: gran tanda de mejoras en los dos modos (dados, combate, escenas, buscador, copias, rastreadores). Corregidos los espacios de conjuro del brujo, los dados de golpe gastados, la CA y PV de las tarjetas y el guardado de campañas locales.
