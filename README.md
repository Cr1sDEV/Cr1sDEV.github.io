# Portafolio y CV — Cristóbal Soto (`@Cr1sDEV`)

Portafolio profesional y currículum interactivo en HTML5, CSS3 y JavaScript puro (sin build), publicado en **GitHub Pages** en **[https://cr1sdev.github.io/](https://cr1sdev.github.io/)**.

## Características principales

- **Portada interactiva** con un control deslizante para alternar la ilustración y la foto. Se puede arrastrar, tocar o usar con las flechas del teclado.
- **Escena 3D** que responde al puntero y al control del retrato. [La escena](js/scene.js) carga Three.js bajo demanda. Si el dispositivo no admite WebGL 2 o prefiere movimiento reducido, se mantiene la [vista estática](assets/3d/portada.webp).
- **[Mostrador](https://github.com/Cr1sDEV/Whatsapp_Agent)**, agente de WhatsApp para tiendas, con [demo en Vercel](https://whatsapp-agent-olive-gamma.vercel.app/) y la [mascota original del proyecto](https://github.com/Cr1sDEV/Whatsapp_Agent/blob/main/public/mostrador-3d.webp).
- **PlanifIA** para Android, web y escritorio. La sección de detalles presenta a Lumi, la arquitectura de IA híbrida y los repositorios de la aplicación y la versión Estudio.
- **Catálogo de 14 proyectos** con filtros por categoría, búsqueda y detalles desplegables. En [js/projects.js](js/projects.js), `demoUrl` permite enlazar una demo externa y `hasLiveDemo` conserva la ruta de GitHub Pages.
- **Perfil técnico y CV imprimible**: diseño limpio preparado para guardar o imprimir como PDF directamente desde el navegador.

## Personalización rápida

Edita [`js/config.js`](js/config.js) para ajustar en un solo lugar:

- `playStoreUrl`: pega el enlace público de **PlanifIA** en Google Play Store cuando quieras mostrar el botón directo.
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
