# Portafolio y CV — Cristóbal Soto (`@Cr1sDEV`)

Portafolio profesional y currículum interactivo en HTML5, CSS3 y JavaScript puro (sin build), publicado en **GitHub Pages** en **[https://cr1sdev.github.io/](https://cr1sdev.github.io/)**.

## Características principales

- **Portada interactiva** con el retrato mitad anime y mitad fotografía. El deslizador cambia también el sombreado de los objetos, las órbitas y el fondo. Usa las flechas para ajustar la división, Inicio para ver la foto y Fin para ver la ilustración.
- **Animaciones 3D** de la [portada](js/scene.js), [Lumi](js/lumi.js) y [Mostrador](assets/3d/mostrador.webm). Cada una se reproduce al entrar en pantalla y tiene su propio botón de pausa. Si el sistema solicita movimiento reducido, usa «Animar 3D» para iniciar la reproducción.
- La portada y Lumi usan Three.js y responden al puntero. Sin WebGL 2 se reproducen en WebM transparente, como Mostrador. El vídeo de la portada incluye las dos versiones de la escena en cada fotograma para mantener el deslizador sincronizado.
- **[Mostrador](https://github.com/Cr1sDEV/Whatsapp_Agent)**, agente de WhatsApp para tiendas, con [demo en Vercel](https://whatsapp-agent-olive-gamma.vercel.app/) y la [mascota original del proyecto](https://github.com/Cr1sDEV/Whatsapp_Agent/blob/main/public/mostrador-3d.webp).
- **[PlanifIA](https://planifia.cl/)** con acceso a [Google Play](https://play.google.com/store/apps/details?id=cl.planifia.app&hl=es_US). El [saludo de Lumi en WebP transparente](assets/3d/lumi-animado.webp) dura cinco segundos y se puede usar sin Three.js.
- **Catálogo de 14 proyectos** con filtros por categoría, búsqueda y detalles desplegables. En [js/projects.js](js/projects.js), `demoUrl` permite enlazar una demo externa y `hasLiveDemo` conserva la ruta de GitHub Pages.
- **[Currículum en PDF](output/pdf/CV-Cristobal-Soto.pdf)** de una página. Al imprimir desde el navegador solo se muestra la sección de CV, independientemente de los filtros del catálogo.

## Asistente del portafolio

El chat carga Firebase AI Logic y App Check al enviar la primera pregunta. Usa Gemini con la plantilla de servidor `portafolio` del proyecto `portafolio0`. El navegador solo incluye la configuración pública de Firebase y la clave de sitio de reCAPTCHA Enterprise. No agregues claves de Gemini a GitHub Pages.

La interfaz envía la pregunta y un resumen de los dos últimos intercambios. El historial se conserva en memoria hasta borrar la conversación o recargar la página. Los enlaces se construyen con los datos del catálogo. Si la consulta falla, se identifica la respuesta local.

Al cambiar el perfil, la formación o los proyectos, regenera y publica la plantilla con Node.js y la CLI de Firebase desde la raíz del repositorio.

```powershell
node scripts/portfolio-context.mjs
npx firebase-tools@15.40.0 deploy --only ailogic:templates --project portafolio0
```

El script combina el texto de la sección imprimible de [index.html](index.html) con [js/config.js](js/config.js) y [js/projects.js](js/projects.js). Para la vista local se necesita un token temporal de depuración de App Check si se quiere consultar Gemini. El dominio de producción usa reCAPTCHA Enterprise.

## Actualizar el CV

Edita la sección `#cv` en [index.html](index.html) y los datos de contacto en [js/config.js](js/config.js). Para mantener la descarga al día, pulsa **Imprimir CV**, elige **Guardar como PDF** en A4 al 100 % sin encabezados ni pies de página y reemplaza `output/pdf/CV-Cristobal-Soto.pdf` antes de publicar.

## Personalización rápida

Edita [`js/config.js`](js/config.js) para ajustar en un solo lugar:

- `playStoreUrl` enlaza la ficha de PlanifIA en Google Play. La URL web se define en `demoUrl` de `PlanifIA_Seller` en [js/projects.js](js/projects.js).
- `email`: agrega tu correo de contacto si deseas mostrar un botón de Email directo.
- `phone`: teléfono de contacto y enlace directo a WhatsApp en la sección de contacto y el CV imprimible.
- `githubUsername`: centraliza la cuenta de GitHub usada en todos los enlaces.

## Vista previa local

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Luego abre `http://127.0.0.1:8765/`. El servidor HTTP permite cargar los módulos de la escena. El sitio incluye una compilación ES de Three.js 0.187.0 con RoundedBoxGeometry y su [licencia MIT](js/vendor/three.LICENSE.txt).

## Actualizar GitHub Pages

```powershell
git add .
git commit -m "Actualiza portafolio"
git push
```
