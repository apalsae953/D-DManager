# Bitácora de D&D Manager

## 1. Qué es
Gestor de fichas, campañas y combates con dos modos independientes: D&D 5e y Jujutsu (reglas de fans, documentos CC BY-NC-SA).
React 18, Vite 6, Tailwind 3 y Supabase; three.js y cannon-es solo para los dados 3D. Se publica en Vercel desde `main`: https://dndmanager131.vercel.app

- Arrancar: `npm run dev` (en `.claude/launch.json`: `dnd-jujutsu-dev`, puerto 5178)
- Probar: `npm test` (reglas, campañas y contenido, en `tests/`)
- Compilar: `npm run build`

## 2. Mapa
- `src/App.jsx`: sesión, carga y guardado, vistas de D&D. No hay router: la vista es estado.
- `src/contexto/`: `ContextoSistema` (modo y entrada), `ContextoAvisos`, `ContextoDados`, `ContextoAjustes` (preferencias; la pantalla es `components/ajustes/`).
- `src/motor/`: reglas puras de 5e. `claves.js` (`claveDe`: clase sin tildes, para las tablas), `efectos` (contador de turnos, los dos modos).
- `src/dominio/`: lógica sin pantalla. `sistemas`, `bestiario`, `copiaFicha`, `normas` (árbol y buscador), `heroes`, `participantes` (iniciativa), `mesaCampana` (lo que se comparte con los jugadores), `ajustesMesa`, `vidaFicha`, `tiradasMesa`, `creador` (ficha paso a paso), `criaturaNormas` (monstruo del reglamento → bestiario), `rehidratar`, `medidasImagen` (medidas ideales, encuadre y texto para una IA).
- `src/servicios/`: `canalMesa` (directo), `ajustes`, `invitacion` (enlace para unirse), `capitulosNormas`, `sinGuardar`, `imagenes`, `preferenciaEscena` (entrada), `enCombate`, `almacen` (`guardarLocal`).
- `src/hooks/`: `usePanelMaster` (iniciativa, los dos modos), `useMesaCampana`, `useCompartirCombate`, `useAvisosMesa`, `useVidaEnMesa`, `useFichaAlDia` (ficha abierta en dos sitios), `useTiradasMesa`, `useReordenar`, `useColaGuardado`, `useBestiario`.
- `src/components/`: D&D y lo común a los dos modos: `campana/` (lista, sala del jugador, mesa de dirección), `combate/` (`ElegirParticipantes`, `Turnos`), `creador-personaje/` (`LaminaHeroe`, `PasosOrigen`, `PasoConjuros`, `PasosFicha`), `heroes/`, `normas/` (`AlBestiario`), `comunes/` (`Ventana`, `Pestanas`, `EntradaSistema`, `ElegirEscena`; `VentanaRetrato`, `Encuadre`, `MedidasImagen` y `FotoRetrato` para toda imagen), `dados/`.
- `src/dados3d/`: geometría y física; pantalla en `dados/MesaDados3D.jsx`. `src/escenasDnd/` y `src/jujutsu/escenas/`: entradas.
- `src/jujutsu/`: modo Jujutsu, bajo demanda. `motor/` (`armas`, `equipo`, `propias`: técnica, raza, clase y trasfondo propios; `clase`: rasgos por nivel; `enJuego`: usar un rasgo; `tecnicaCompartida`), `componentes/` (`CatalogoEquipo`, `taller/`, `mesa/`), `personajes/`.
- `src/datos/`: conjuros, monstruos, equipo, `paquetes`, héroes; `datos/jujutsu/` para el otro modo (`rasgosClase`).
- `public/normas/{2024,2014}/`: reglamento oficial en español, un JSON por capítulo (formato en `dominio/normas.js`).
- `src/estilos/`: `mejoras.css`, `piezas.css` y `creador.css` (prefijo `fj-`; `cr-` es de la iniciativa) y `taller.css` (`tl-`), con variables `--pz-*` por modo. `public/tema.js` aplica modo y ajustes antes de pintar.
- `db/esquema.sql`: referencia. `db/migraciones/`: cambios de la base, ya aplicados. `vercel.json`: cabeceras y CSP.

## 3. Decisiones y convenciones
- Todo lo visible y los comentarios, en español de España. El inglés, solo como subtítulo pequeño.
- Los dos modos no se mezclan: las campañas se distinguen por `configuracion.sistema`.
- No se inventan mecánicas: mandan los documentos. Lo que crea cada jugador es libre: el «repaso con el manual» avisa, nunca bloquea.
- Los rasgos de clase no se guardan en la ficha: salen de `rasgosDeClase` según el nivel; solo se guarda lo elegido y lo gastado.
- Compartir una técnica es `tecnica_compartida` en la ficha; la respuesta de quien dirige es una fila `mesa:tecnica:…` con la huella de lo que vio, y si la técnica cambia vuelve a revisión.
- Una maldición propia es una fila de `monstruos` con `fuente: 'jujutsu'`; el bestiario de D&D las aparta.
- Los puntos de golpe de Jujutsu usan el dado de su clase, no el de la de D&D que se llame igual.
- Las normas de D&D son los SRD 5.2.1 y 5.1 en español (CC BY 4.0, con atribución).
- Lo nuevo de una ficha va en `personajes.datos_ficha` (jsonb), sin migraciones. Lo que comparte quien dirige son filas de `reglas_personalizadas` con clave `mesa:…`.
- A qué campaña pertenece una ficha lo dice solo la columna `partida_id`, y guardar la ficha nunca la toca: así se salían los jugadores.
- Nada escribe en la cuenta sin comprobar el error; fichas, notas y bitácora pasan por `useColaGuardado`.
- Una campaña está en tres listas de `App.jsx`: se cambia siempre con `cambiarCampana`. `useBestiario` se llama solo ahí; las criaturas se distinguen por `id`.
- En directo: los canales solo avisan (tipo e id, nunca datos) y cada cliente lee con sus permisos. Canal `mesa:` por campaña y `cuenta:` entre los dispositivos de una persona (`avisarCuenta` tras guardar, crear o borrar). Lo que llega de fuera no se vuelve a guardar.
- Los jugadores no reciben cifras de las criaturas ni las ocultas (`combateParaJugadores`).
- La vida de un personaje vive en su ficha; quien dirige añade un ajuste a `datos_ficha.ajustes_mesa` y cada copia aplica los que le falten. Los turnos de la ficha bajan igual al llegar su turno en la mesa: el ajuste lleva un id fijo por combate y ronda, así dos aparatos cuentan uno. Solo cuenta la web abierta del jugador.
- El retrato guarda `avatar_foco` (qué no se corta) y `avatar_fecha`: la mesa solo vuelve a pedir la foto si cambia la fecha. La imagen de entrada es de cada aparato, con su encuadre.
- Dados 3D: el número lo decide la física. Tocar marca; los marcados se lanzan arrastrando o con el botón. Cada resultado va unido a sus dados (`clave`).
- En Jujutsu, equipar un arma crea su ataque y soltarla lo quita.
- Los perfiles los ve cualquier cuenta: ahí no va el nombre real.
- La CSP solo permite scripts propios. Nada de `alert`/`confirm`: `useAvisos()`. En el navegador se escribe solo con `guardarLocal`.
- Pantallas: sin desplazamiento lateral de 320 a 2560 px, textos sin recortar (`texto-entero`), campos de 16 px en táctil, alturas en `dvh`. Debe caber también con la letra «Muy grande».
- Una clase que no aparezca en un JSX no va en `index.css`: Tailwind la elimina. Muchos archivos usan CRLF.

## 4. Estado actual
- Funciona y está publicado todo lo del historial. Revisado con cuentas simuladas; falta probar con móviles de verdad.
- Migraciones 1 y 2 aplicadas en Supabase el 2026-12-23. A una campaña solo se entra con `unirse_a_partida_por_codigo`, y cada cuenta ve solo las suyas.
- Una tarea diaria externa consulta `monstruos` para que Supabase no pause el proyecto.
- Las criaturas «visibles» las ve toda la web, no solo la campaña.

## 5. Próximos pasos
- Probar una partida real con varias cuentas y móviles.
- Pasar las 16 fichas de shikigamis y compañeros del manual (son imágenes).
- Activar Web Analytics en el panel de Vercel.
- Idea: criaturas solo para la campaña (pide cambiar la base).

## 6. Historial
- 2026-12-23: medidas recomendadas y encuadre en retratos y entrada, foto en directo para la mesa y turnos que bajan solos.
- 2026-12-23: migraciones 1 y 2 aplicadas en la base real.
- 2026-12-23: rasgos de clase de Jujutsu, contador de turnos, técnicas compartidas, maldiciones propias en la cuenta y conjuros en el creador.
- 2026-12-23: taller de técnicas, raza, clase, trasfondo y armas propias en Jujutsu.
- 2026-12-23: creador de personajes rehecho; monstruos de las normas al bestiario con un botón.
- 2026-12-23: tiradas para toda la mesa, dados que se arrastran y catálogo de equipo de Jujutsu.
- 2026-12-23: daño y propiedades de cada herramienta maldita; ventaja en los dados 3D; paquetes de D&D.
- 2026-12-23: campañas rehechas, héroes hechos y al azar, normas oficiales y ajustes.
- 2026-12-23: entrada de D&D con tres escenas y repaso de lo online.
- 2026-12-23: las 22 maldiciones de Jujutsu, con su ficha completa.
