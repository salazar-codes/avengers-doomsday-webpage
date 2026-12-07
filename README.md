<p align="center">
  <img src="docs/banner.jpg" alt="Avengers: Doomsday · cuenta regresiva" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript ES2020" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white" alt="Vite 8.4" />
  <img src="https://img.shields.io/badge/GSAP-3.15-0AE448?logo=greensock&logoColor=black" alt="GSAP 3.15" />
  <img src="https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white" alt="Three.js r187" />
  <img src="https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 22" />
</p>

<p align="center">
  <a href="https://github.com/salazar-codes/avengers-doomsday-webpage/actions/workflows/deploy.yml"><img src="https://github.com/salazar-codes/avengers-doomsday-webpage/actions/workflows/deploy.yml/badge.svg" alt="Deploy" /></a>
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" />
  <img src="https://img.shields.io/badge/idioma-ES-3ddc84" alt="Español" />
  <img src="https://img.shields.io/badge/uso-educativo-ff7a6b" alt="Uso educativo" />
</p>

<h1 align="center">Avengers: Doomsday · Cuenta regresiva</h1>

Una web de fans para la previa del estreno de **Avengers: Doomsday**: cuenta regresiva, el villano con parallax, tráilers, la ruta de películas para llegar al día, personajes, trivia y un **ticket holográfico** que puedes descargar, compartir o regalar a alguien para ir juntos al cine.

> Vite + GSAP + Three.js · fuentes autoalojadas · sonido sintetizado con Web Audio · responsive · respeta `prefers-reduced-motion`

_English summary at the bottom._

> Prueba el sitio aquí: https://salazar-codes.github.io/avengers-doomsday-webpage/

## Qué incluye

| Sección | Qué hace |
|---|---|
| **Loader** | Fondo a pantalla completa que se ilumina de abajo hacia arriba con el progreso, con el logo oficial encima. |
| **Tickets de entrada** | Eliges tu bando (Doom, Vengadores, X-Men o 4 Fantásticos) en tickets 3D que siguen al cursor. El color de toda la web cambia según el bando. |
| **Hero** | Foto real de Doom en Three.js con parallax suave, humo y partículas, y la cuenta regresiva al estreno (17 de diciembre de 2026 en Latinoamérica). |
| **El villano** | Doom de cuerpo entero con parallax por capas al hacer scroll y al mover el mouse. |
| **Datos** | Cifras y hechos del estreno con contadores animados. |
| **Tráilers** | Los tráilers de YouTube se cargan solo al hacer clic (`youtube-nocookie`), así la página no carga nada de YouTube hasta entonces. |
| **Ruta del multiverso** | Películas y series en orden. Marca las que ya viste y se guardan en tu navegador. |
| **Personajes** | Cartas que giran con actor, descripción, poder y última aparición. |
| **Bando** | Cambia tu lealtad en cualquier momento, con una transición glitch. |
| **Trivia** | Cinco preguntas con resultado final. |
| **Tu ticket** | Ticket holográfico con nombre, asiento, frase del bando, número de serie y **código de barras Code 128 real**. Formato *Ticket* o *Historia* (1080×1920, con QR a la web). Modo **Invitar a alguien**. Se ve en grande en un modal y se descarga en PNG a doble resolución. En el celular también se puede compartir directo. |
| **Easter egg** | Escribe `DOOM` en el teclado. |

Extras: cursor personalizado con estela, sonidos sutiles al pasar sobre las cards y al hacer clic (con botón de silencio), y todo en español.

## Crea tu copia paso a paso

¿Es tu primera vez con un proyecto así? Sigue estos pasos en orden.

### 0. Lo que necesitas

- Una cuenta de [GitHub](https://github.com/).
- [Git](https://git-scm.com/downloads) instalado. Compruébalo con `git --version`.
- [Node.js](https://nodejs.org/) **22** (la versión está en `.nvmrc`). Compruébalo con `node -v`.
- Un editor de código, por ejemplo [VS Code](https://code.visualstudio.com/).

### 1. Haz tu copia (fork)

Arriba a la derecha de este repositorio, pulsa **Fork → Create fork**.

### 2. Descárgala a tu computadora

```bash
git clone https://github.com/<tu-usuario>/avengers-doomsday-webpage.git
cd avengers-doomsday-webpage
npm install
```

### 3. Míralo en tu navegador

```bash
npm run dev
```

Abre http://localhost:5173. Para verlo en tu celular, conéctalo al mismo wifi y abre la dirección **Network** que muestra la terminal. Para detenerlo, pulsa `Ctrl + C`.

### 4. Publícalo gratis en GitHub Pages

1. Sube tus cambios (`git add .`, `git commit -m "mi versión"`, `git push`).
2. En tu repo, ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.
3. Si es un fork, abre la pestaña **Actions** y pulsa **"I understand my workflows, go ahead and enable them"**.
4. Cada `push` a `master` compila y publica solo. En 1 o 2 minutos estará en `https://<tu-usuario>.github.io/avengers-doomsday-webpage/`.

### Problemas frecuentes

| Problema | Solución |
|---|---|
| La página se queda en negro al abrir `index.html` con doble clic | El proyecto necesita Vite. Usa `npm run dev` o `npm run preview`. |
| No suena nada | Los navegadores bloquean el audio hasta el primer clic. Elige un ticket y revisa el botón de sonido arriba a la derecha. |
| En la PC no aparece el botón "Compartir" | Es normal: Chrome y Firefox de escritorio no permiten compartir imágenes. Ahí solo se descarga. En el celular sí aparece. |
| El QR del ticket apunta a `localhost` | El QR usa la dirección donde está abierta la página. Publicado en GitHub Pages, apunta a tu sitio. |
| No aparece el workflow en Actions | Activa las Actions del fork (paso 4.3). |

## Comandos

```bash
npm install
npm run dev        # http://localhost:5173 (también visible en tu red local)
npm run build      # genera /dist optimizado (base relativa)
npm run preview    # sirve /dist para probar el build
```

`/dist` se puede subir tal cual a GitHub Pages, Netlify, Vercel o cualquier hosting estático.

## Dónde cambiar cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Fecha de estreno, bandos (colores y frases), datos, ruta, personajes, trivia y tráilers | `src/data.js` |
| Colores por bando en CSS | `src/styles/main.css` → `body[data-side=…]` |
| Diseño del ticket (horizontal e historia), código de barras y QR | `src/ticket.js` |
| Escena 3D del hero (parallax, humo, partículas) | `src/scene.js` |
| Sonidos | `src/audio.js` |
| Textos de cada sección | `index.html` |
| Imágenes | `src/assets/img/` (WebP; Vite les pone hash) |

## Arquitectura

```
index.html            estructura de todas las secciones
src/
  main.js             flujo loader → tickets → sitio, secciones, trivia, sonidos de UI, easter egg
  ticket.js           ticket en canvas: formatos, Code 128, QR, holograma, modal, descarga y compartir
  scene.js            Three.js: foto con parallax + shader de humo + partículas (se carga aparte)
  audio.js            sonidos sintetizados con Web Audio (sin archivos de audio)
  data.js             todo el contenido editable
  styles/main.css     estilos y temas por bando
  assets/img/         imágenes optimizadas
docs/banner.jpg       banner de este README
.github/workflows/    despliegue a GitHub Pages
```

**Rendimiento**

- Three.js (la parte más pesada) va en un chunk aparte que se descarga mientras corre el loader. El JS principal pesa ~70 kB comprimido.
- Imágenes en WebP con nombre con hash, para caché larga.
- Fuentes autoalojadas con `@fontsource`, sin llamadas a Google Fonts.
- Los tráilers de YouTube se cargan solo al hacer clic.
- El CSS va en el `<head>`, así no hay destellos sin estilo en la primera carga.

**Accesibilidad**: navegación con teclado, `aria-live` en el loader y en los avisos, textos alternativos, modal nativo con `<dialog>` (se cierra con Esc) y animaciones reducidas si el sistema lo pide.

---

## Tecnologías y librerías

| Librería | Uso en el proyecto | Licencia |
|---|---|---|
| [Vite](https://vitejs.dev/) | Servidor de desarrollo y build (dev dependency) | MIT |
| [GSAP](https://gsap.com/) + ScrollTrigger | Loader, transiciones, parallax con scroll, impresión del ticket | [Licencia estándar de GSAP](https://gsap.com/standard-license/) (gratuita, incluso para uso comercial) |
| [Three.js](https://threejs.org/) | Escena WebGL del hero: parallax de la foto, shader de humo y partículas | MIT |
| [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) | QR del ticket en formato historia | MIT |
| [@fontsource-variable/cinzel](https://fontsource.org/fonts/cinzel) | Tipografía Cinzel (títulos) | Paquete MIT · fuente SIL OFL 1.1 |
| [@fontsource/rajdhani](https://fontsource.org/fonts/rajdhani) | Tipografía Rajdhani (etiquetas y botones) | Paquete MIT · fuente SIL OFL 1.1 |
| [@fontsource/barlow](https://fontsource.org/fonts/barlow) | Tipografía Barlow (texto) | Paquete MIT · fuente SIL OFL 1.1 |

Sin librerías externas también se usan:

- **Canvas 2D** para dibujar el ticket y el código de barras Code 128 (codificador propio en `src/ticket.js`).
- **Web Audio API** para todos los sonidos, generados en el momento.
- **Web Share API** para compartir la imagen desde el celular.
- **`<dialog>`** nativo para el modal del ticket.
- **GitHub Actions** (`actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact`, `actions/deploy-pages`) para el despliegue.

## Aviso legal / Disclaimer

- **Proyecto personal, educativo y sin fines de lucro.** Esta web es un proyecto de fan, de código abierto, creado para aprender y experimentar con animaciones, WebGL y canvas. No se vende, no tiene publicidad y no busca generar ingresos.
- **No afiliado a Marvel ni a Disney.** Este proyecto **no está afiliado, patrocinado ni respaldado por Marvel Studios ni The Walt Disney Company**. *Avengers: Doomsday*, sus personajes, nombres, logos e imágenes son marcas y propiedad de Marvel y Disney.
- **Imágenes.** Se usan material promocional oficial y arte de fans (Hawqman Studios), solo con fines de estudio. Si eres titular de alguna imagen y quieres que se retire, abre un *issue* y se quitará.
- **Los tickets no son entradas.** Los tickets que genera la web son recuerdos digitales y no sirven para entrar a ningún cine.
- **Sin garantías.** El código se ofrece "tal cual", sin garantías de ningún tipo, según la licencia MIT. La licencia cubre solo el código, no las marcas ni las imágenes de terceros.

## English

A fan-made countdown site for *Avengers: Doomsday*, built with Vite, GSAP and Three.js. It includes a light-up loader, side selection that re-themes the whole site, a Three.js parallax hero, trailers, a watch-order checklist, flip cards, a trivia game and a downloadable holographic ticket (ticket and 9:16 story formats, real Code 128 barcode, QR, invite mode). Run `npm install && npm run dev`. Every push to `master` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

The code is MIT-licensed. This is an educational, non-commercial fan project and is not affiliated with or endorsed by Marvel Studios or The Walt Disney Company. All characters, names, logos and images belong to their respective owners.
