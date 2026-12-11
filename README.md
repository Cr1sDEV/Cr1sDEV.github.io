# Portafolio y CV — Cristóbal Soto (`@Cr1sDEV`)

Portafolio profesional y currículum interactivo en HTML5, CSS3 y JavaScript puro (sin build), publicado en **GitHub Pages** en **[https://cr1sdev.github.io/](https://cr1sdev.github.io/)**.

## Características principales

- **Portada de retrato dividido interactivo**: combina una ilustración editorial (`producto & IA`) y fotografía formal de estudio (`<full-stack>`) alineadas píxel a píxel, con desplazamiento suave al mover el cursor en escritorio y controles táctiles en móvil.
- **Proyecto estrella PlanifIA**: presenta la aplicación multiplataforma lista para Google Play (`PlanifIA_Seller`, `v2.3.6`), su asistente **Lumi**, Supabase e IA híbrida (Ollama local + GPT-6 Luna), junto a `PlanifIA` Estudio.
- **Índice abierto de proyectos**: los 13 repositorios principales de [`@Cr1sDEV`](https://github.com/Cr1sDEV) con filtros por categoría, búsqueda instantánea y despliegue en línea.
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

Luego abre `http://127.0.0.1:8765/`.

## Actualizar GitHub Pages

```powershell
git add .
git commit -m "Actualiza portafolio"
git push
```
