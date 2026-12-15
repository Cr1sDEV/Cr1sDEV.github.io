// Toma solo información pública. No se carga código del visitante ni de un sitio remoto.
import { mkdir, readFile, writeFile } from "node:fs/promises";

globalThis.window = {};
await import("../js/config.js");
await import("../js/projects.js");
const cfg = window.PORTFOLIO_CONFIG;
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const cv = html.match(/<section [^>]*id="cv"[^>]*>([\s\S]*?)<\/section>/)?.[1];
if (!cv || !window.PORTFOLIO_PROJECTS?.length) throw Error("No se encontró el CV o el catálogo");
const text = cv.slice(cv.indexOf('<div class="cv-body">'))
  .replace(/<h4><a\b[^>]*>([^<]*)<\/a>/g, "<h4>$1")
  .replace(/<a\b[^>]*>[^<]*<\/a>/g, "")
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
if (!text.includes("Formación")) throw Error("Revisar la extracción del CV");
const context = {
  cv: { nombre: cfg.fullName, rol: cfg.role, perfil: text, cantidadProyectos: window.PORTFOLIO_PROJECTS.length },
  contacto: { pais: cfg.location, correo: cfg.email, telefono: cfg.phone, github: cfg.handle },
};
for (const {id, title, description, highlights, stack, award} of window.PORTFOLIO_PROJECTS) {
  context[id] = { title, description, highlights, stack, premio: award?.result };
}
const source = await readFile(new URL("./portafolio.prompt", import.meta.url), "utf8");
const data = JSON.stringify(context);
if (data.includes("{{")) throw Error("El catálogo contiene instrucciones de plantilla");
await mkdir(new URL("../prompts/", import.meta.url), { recursive: true });
await writeFile(new URL("../prompts/portafolio.prompt", import.meta.url),
  source.replace("%%CONTEXTO%%", () => data));
