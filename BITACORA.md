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
- `src/motor/`: reglas puras de 5e. `claves.js` (`claveDe`: clase sin tildes, para las tablas).
- `src/dominio/`: lógica sin pantalla. `sistemas`, `bestiario`, `copiaFicha`, `normas` (árbol y buscador), `heroes`, `participantes` (iniciativa), `mesaCampana` (lo que se comparte con los jugadores), `ajustesMesa`, `vidaFicha`, `tiradasMesa`, `creador` (ficha paso a paso), `criaturaNormas` (monstruo del reglamento → bestiario), `rehidratar`.
- `src/servicios/`: `canalMesa` (directo), `ajustes`, `invitacion` (enlace para unirse), `capitulosNormas`, `sinGuardar`, `imagenes`, `almacen` (`guardarLocal`).
- `src/hooks/`: `usePanelMaster` (iniciativa, los dos modos), `useMesaCampana`, `useCompartirCombate`, `useAvisosMesa`, `useVidaEnMesa`, `useFichaAlDia` (ficha abierta en dos sitios), `useTiradasMesa`, `useReordenar`, `useColaGuardado`, `useBestiario`.
- `src/components/`: D&D y lo común a los dos modos: `campana/` (lista, sala del jugador, mesa de dirección), `combate/` (`ElegirParticipantes`), `creador-personaje/` (`LaminaHeroe`, `PasosOrigen`, `PasosFicha`), `heroes/`, `normas/` (`AlBestiario`), `comunes/` (`Ventana`, `Pestanas`, `EntradaSistema`, `ElegirEscena`), `dados/`.
- `src/dados3d/`: geometría, física y aspecto; la pantalla es `dados/MesaDados3D.jsx`.
- `src/escenasDnd/` y `src/jujutsu/escenas/`: pantallas de entrada.
- `src/jujutsu/`: modo Jujutsu, bajo demanda. `motor/` (`armas`, `equipo`, `propias`: técnica, raza, clase y trasfondo propios), `componentes/` (`CatalogoEquipo`, `taller/`: crear técnicas y rasgos), `personajes/`.
- `src/datos/`: conjuros, monstruos, equipo, `paquetes`, héroes; `datos/jujutsu/` para el otro modo.
- `public/normas/{2024,2014}/`: reglamento oficial en español, un JSON por capítulo (formato en `dominio/normas.js`).
- `src/estilos/`: `mejoras.css`, `piezas.css` y `creador.css` (prefijo `fj-`; `cr-` es de la iniciativa) y `taller.css` (`tl-`), con variables `--pz-*` por modo. `public/tema.js` aplica modo y ajustes antes de pintar.
- `db/esquema.sql`: referencia. `db/migraciones/`: cambios por aplicar, en orden. `vercel.json`: cabeceras y CSP.

## 3. Decisiones y convenciones
- Todo lo visible y los comentarios, en español de España. El inglés, solo como subtítulo pequeño.
- Los dos modos no se mezclan: las campañas se distinguen por `configuracion.sistema`.
- No se inventan mecánicas: mandan los documentos. Lo que crea cada jugador es libre: el «repaso con el manual» avisa, nunca bloquea.
- Un rasgo propio lleva nivel, coste, usos, dados y estado (activo, a prueba o apartado). Los puntos de golpe de Jujutsu usan el dado de su clase, no el de la de D&D que se llame igual.
- Las normas de D&D son los SRD 5.2.1 y 5.1 en español (CC BY 4.0, con atribución). Los manuales completos no se copian.
- Lo nuevo de una ficha va en `personajes.datos_ficha` (jsonb), sin migraciones. Lo que comparte quien dirige son filas de `reglas_personalizadas` con clave `mesa:…`.
- A qué campaña pertenece una ficha lo dice solo la columna `partida_id`, y guardar la ficha nunca la toca: así se salían los jugadores.
- Nada escribe en la cuenta sin comprobar el error; fichas, notas y bitácora pasan por `useColaGuardado`.
- Una campaña está en tres listas de `App.jsx`: se cambia siempre con `cambiarCampana`. `useBestiario` se llama solo ahí; las criaturas se distinguen por `id`.
- En directo: los canales solo avisan (tipo e id, nunca datos) y cada cliente lee con sus permisos. Además se repasa cada 40 s. Canal `mesa:` por campaña y `cuenta:` entre los dispositivos de una persona: tras guardar, crear o borrar se llama a `avisarCuenta`. Lo que llega de fuera no se vuelve a guardar (`base` en `useGuardadoAutomatico`).
- Los jugadores no reciben cifras de las criaturas ni las ocultas (`combateParaJugadores`).
- La vida de un personaje vive en su ficha; quien dirige añade un ajuste a `datos_ficha.ajustes_mesa` y cada copia aplica los que le falten.
- Dados 3D: el número lo decide la física. Tras caer, tocar solo marca o desmarca; los marcados se lanzan arrastrando uno de ellos o con el botón. Cada resultado va unido a sus dados (`clave`).
- Tiradas: la bandeja deja elegir campaña (`elegirMesa`) o tirar en secreto.
- Quien saca de una campaña a su último personaje sale de ella.
- En Jujutsu, equipar un arma crea su ataque y soltarla lo quita. Los paquetes se guardan siempre abiertos en sus cosas.
- Los perfiles los ve cualquier cuenta: ahí no va el nombre real.
- La CSP solo permite scripts propios. Nada de `alert`/`confirm`: `useAvisos()`. En el navegador se escribe solo con `guardarLocal`.
- Las imágenes de Gojo, Higuruma y Nanami las aportó el dueño de la web.
- Pantallas: sin desplazamiento lateral de 320 a 2560 px, textos sin recortar (`texto-entero`), campos de 16 px en táctil, alturas en `dvh`. Debe caber también con la letra «Muy grande».
- Una clase que no aparezca escrita en un JSX va en `mejoras.css` o `piezas.css`, no en `index.css`: Tailwind la elimina.
- Muchos archivos usan CRLF: ojo con los reemplazos por script.

## 4. Estado actual
- Funciona y está publicado todo lo del historial. Revisado con cuentas simuladas; falta probar con móvil y cuentas de verdad.
- Migraciones de `db/migraciones/` SIN aplicar en Supabase. Se aplican la 1 y después la 2. Sin ellas: no se sacan fichas ajenas (avisa), la bitácora se queda en el navegador y falla el registro con nombre repetido.
- Una tarea diaria externa consulta `monstruos` para que Supabase no pause el proyecto.
- Las criaturas «visibles» las ve toda la web, no solo la campaña; las maldiciones propias viven solo en el navegador.

## 5. Próximos pasos
- Con el sí del dueño de la web: aplicar las migraciones 1 y 2.
- Probar una partida real con varias cuentas y móviles.
- Importar las 16 fichas de shikigamis y compañeros del manual de Jujutsu (son imágenes).
- Activar Web Analytics en el panel de Vercel.
- Ideas: rasgos de cada clase de Jujutsu por niveles, compartir técnicas en la campaña, subclase y conjuros en el creador, criaturas solo para la campaña, maldiciones propias en la cuenta.

## 6. Historial
- 2026-12-23: taller para crear técnicas, raza, clase, trasfondo y armas propias en Jujutsu; 12 técnicas y 8 rasgos del manual que faltaban (79 técnicas); corregidos los PG del Explorador y la EM del Estratega.
- 2026-12-23: creador de personajes rehecho; monstruos de las normas al bestiario con un botón; todo al momento entre dispositivos.
- 2026-12-23: tiradas para toda la mesa, dados que se arrastran, imagen propia en la entrada y catálogo de equipo de Jujutsu.
- 2026-12-23: daño y propiedades de cada herramienta maldita; ventaja en los dados 3D; paquetes de D&D.
- 2026-12-23: campañas rehechas, héroes hechos y al azar, normas oficiales y ajustes.
- 2026-12-23: entrada de D&D con tres escenas y repaso de lo online.
- 2026-12-23: las 22 maldiciones de Jujutsu, con su ficha completa del documento.
- 2026-12-22: varios dados 3D a la vez, con suma y repetición de los elegidos.
- 2026-12-22: repaso de todas las pantallas en los dos modos.
- 2026-12-22: tiradas compartidas y daño del máster en la ficha del jugador.
