# Portafolio y CV — Cristóbal Soto (`@Cr1sDEV`)

Portafolio profesional y currículum interactivo en HTML5, CSS3 y JavaScript puro (sin build), publicado en **GitHub Pages** en **[https://cr1sdev.github.io/](https://cr1sdev.github.io/)**.

## Características principales

- **Portada interactiva** con el retrato mitad anime y mitad fotografía. Arrastra el deslizador o usa las flechas para ajustar la división. Inicio muestra la foto y Fin muestra la ilustración.
- **Animaciones 3D** de la [portada](js/scene.js) y de [Lumi](js/lumi.js) con Three.js. Se activan al entrar en pantalla, responden al puntero y se pueden pausar por separado. Con movimiento reducido o sin WebGL 2 se muestran imágenes estáticas.
- **[Mostrador](https://github.com/Cr1sDEV/Whatsapp_Agent)**, agente de WhatsApp para tiendas, con [demo en Vercel](https://whatsapp-agent-olive-gamma.vercel.app/) y la [mascota original del proyecto](https://github.com/Cr1sDEV/Whatsapp_Agent/blob/main/public/mostrador-3d.webp).
- **[PlanifIA](https://planifia.cl/)** con acceso a [Google Play](https://play.google.com/store/apps/details?id=cl.planifia.app&hl=es_US). El [saludo de Lumi en WebP transparente](assets/3d/lumi-animado.webp) dura cinco segundos y se puede usar sin Three.js.
- **Catálogo de 14 proyectos** con filtros por categoría, búsqueda y detalles desplegables. En [js/projects.js](js/projects.js), `demoUrl` permite enlazar una demo externa y `hasLiveDemo` conserva la ruta de GitHub Pages.
- **Perfil técnico y CV imprimible**: diseño limpio preparado para guardar o imprimir como PDF directamente desde el navegador.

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
