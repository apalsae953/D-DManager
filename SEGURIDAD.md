# Seguridad

Qué está resuelto en el repositorio, qué hay que hacer a mano en el DNS y qué
no depende de nosotros.

## Resuelto en el código

### Cabeceras HTTP

Van en [`vercel.json`](vercel.json) y se aplican a todas las rutas. Como el
fichero es JSON y no admite comentarios, la explicación está aquí.

| Cabecera | Valor | Para qué |
| --- | --- | --- |
| `Content-Security-Policy` | ver abajo | Limita de dónde puede cargar la página scripts, estilos, imágenes y conexiones |
| `X-Content-Type-Options` | `nosniff` | Impide que el navegador adivine el tipo de un fichero e interprete como script algo que no lo es |
| `X-Frame-Options` | `DENY` | Nadie puede meter la web en un iframe (clickjacking) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Al salir a otro sitio solo se envía el dominio, no la ruta completa |
| `Permissions-Policy` | cámara, micrófono, ubicación… en `()` | La página renuncia a permisos que no usa, así que ni puede pedirlos |
| `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` | Aísla la ventana de otras pestañas, dejando viva la ventana emergente por si el acceso con Google pasa a usarla |
| `Cross-Origin-Resource-Policy` | `same-origin` | Otros sitios no pueden incrustar los recursos propios |
| `Cross-Origin-Embedder-Policy` | `credentialless` | Pedido por el análisis. Se usa este valor y no `require-corp` porque ese **rompería los retratos**: la app permite pegar la URL de cualquier imagen y casi ninguna la sirve con la cabecera que `require-corp` exige |
| `X-Permitted-Cross-Domain-Policies` | `none` | Cierra las políticas heredadas de Flash/Acrobat |
| `X-DNS-Prefetch-Control` | `off` | El navegador no resuelve por adelantado dominios de enlaces que el usuario no ha pulsado |

No se añade `Strict-Transport-Security` porque Vercel ya la envía; duplicarla
daría dos cabeceras.

### La Content-Security-Policy, origen por origen

Cada permiso está porque algo concreto lo necesita:

| Directiva | Valor | Por qué |
| --- | --- | --- |
| `script-src` | `'self'` | No hay ni un script en línea. El que aplicaba el tema antes de pintar se sacó a [`public/tema.js`](public/tema.js) justo para poder prescindir de `'unsafe-inline'` y de un hash que habría que recalcular a mano |
| `style-src` | `'self' 'unsafe-inline'` + `fonts.googleapis.com` | Google Fonts sirve la hoja de estilos. Se mantiene `'unsafe-inline'` porque si algún estilo se escapara, el fallo sería invisible y catastrófico de cara al usuario; el riesgo de inyección de CSS es muy inferior al de JavaScript |
| `font-src` | `'self' fonts.gstatic.com data:` | Los ficheros de fuente salen de gstatic |
| `img-src` | `'self' data: blob: https:` | Abierto a propósito: los retratos de personaje y de maldición son URL que pega el usuario. Las imágenes no ejecutan código |
| `connect-src` | `'self'` + el proyecto de Supabase (`https:` y `wss:`) | La API REST y el canal de tiempo real |
| `default-src` | `'self'` | Todo lo demás, cerrado |
| `base-uri`, `object-src`, `frame-src`, `frame-ancestors` | `'none'` | No se usan y son vectores clásicos |
| `form-action` | `'self'` | Ningún formulario puede enviarse a otro dominio |

> **Si cambias de proyecto de Supabase, hay que tocar `connect-src`.** La
> política nombra el origen exacto. Si la variable `VITE_SUPABASE_URL` de Vercel
> apunta a otro proyecto, **la aplicación no podrá iniciar sesión**: el
> navegador bloqueará todas las llamadas. Es lo único de todo esto que puede
> tirar la web, así que compruébalo tras el primer despliegue.

Comprobado antes de desplegar sirviendo `dist/` con estas cabeceras exactas:
la aplicación arranca, cambia de modo, carga las cuatro familias de fuentes y
las imágenes externas, y el navegador no registra ni una violación.

### Otros

- **`/.well-known/security.txt`** — [fichero](public/.well-known/security.txt)
  con el contacto para informar de fallos, según el RFC 9116. Su campo
  `Expires` caduca el **1 de diciembre de 2027**: hay que renovarlo antes.
- **Previsualización al compartir** — etiquetas OpenGraph y Twitter Card en
  `index.html`, con imagen propia en `public/og.jpg` (800 × 420, proporción
  1,9:1).

## Pendiente: registros DNS

Esto **no se puede hacer desde el repositorio**. Hay que entrar en el panel de
quien gestione el DNS del dominio.

### SPF, DMARC y DKIM

Los tres sirven para que nadie pueda enviar correo haciéndose pasar por tu
dominio. Lo que hay que publicar depende de una pregunta: **¿sale algún correo
desde ese dominio?**

Ojo: los correos de registro y de recuperación de contraseña los envía Supabase
desde *su* dominio, no desde el tuyo. Si no has configurado un SMTP propio, la
respuesta es que no sale ninguno.

**Caso A — del dominio no sale correo** (lo más probable). Se declara
explícitamente, que es lo que corta el fraude de raíz:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| TXT | `@` | `v=spf1 -all` |
| TXT | `_dmarc` | `v=DMARC1; p=reject; rua=mailto:TU_CORREO; aspf=s; adkim=s` |

Con esto no hace falta DKIM: no hay nada que firmar.

**Caso B — sí se envía correo.** Hay que listar al proveedor. Para Google
Workspace sería:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| TXT | `@` | `v=spf1 include:_spf.google.com -all` |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:TU_CORREO` |

Empieza por `p=none`, que solo informa. Cuando lleves unas semanas viendo en
los informes que todo tu correo legítimo pasa, súbelo a `p=quarantine` y luego
a `p=reject`. Si lo pones en `reject` desde el principio y algo está mal
configurado, **tu propio correo deja de llegar**.

El DKIM lo genera el proveedor de correo: te da un registro TXT con el nombre
`<selector>._domainkey` y lo pegas tal cual.

### DNSSEC

Se activa en el registrador del dominio, normalmente con un interruptor. Firma
tus registros DNS para que nadie pueda falsificarlos. Si el dominio es un
`.vercel.app`, esto no lo controlas tú.

## No se puede arreglar

| Aviso | Por qué |
| --- | --- |
| **Sin firewall de aplicación (WAF)** | Hay que contratarlo. Vercel lo incluye en sus planes de pago, o se pone Cloudflare por delante. En un proyecto personal rara vez compensa |
| **El servidor revela que es Vercel** | La cabecera `Server: Vercel` la pone su infraestructura y no se puede quitar desde `vercel.json`. Es informativo: saber que algo corre en Vercel no abre ningún agujero |
| **Sin grapado OCSP** | Depende del TLS de Vercel, no de la aplicación |
