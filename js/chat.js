const byId = id => document.getElementById(id);
const dialog = byId("chat");
const launcher = byId("chat-launch");
const form = byId("chat-form");
const input = byId("chat-input");
const submit = form.querySelector("button");
const log = byId("chat-log");
const status = byId("chat-status");
const scroll = dialog.querySelector(".chat-scroll");
const clear = byId("chat-clear");
const suggestions = byId("chat-suggestions");
const projects = window.PORTFOLIO_PROJECTS;
const cfg = window.PORTFOLIO_CONFIG;
let history = [];
let request = null;

function update() {
  submit.disabled = !!request || !input.value.trim();
  clear.hidden = !log.childElementCount;
  suggestions.hidden = !clear.hidden;
  scroll.scrollTop = scroll.scrollHeight;
}

// El modelo solo elige identificadores. El navegador construye los enlaces con datos públicos conocidos.
function linksFor(id) {
  if (id === "cv") return [["Ver CV", "#cv"], ["Descargar PDF", document.querySelector("#cv a[download]").href]];
  if (id === "contacto") return [["Contacto", "#contacto"], ["GitHub", cfg.getGithubProfileUrl()]];
  const project = projects.find(p => p.id === id);
  if (!project) return [];
  const links = [];
  if (id === "PlanifIA_Seller") links.push(["PlanifIA", project.demoUrl], ["Google Play", cfg.playStoreUrl]);
  else if (project.demoUrl || project.hasLiveDemo) {
    links.push([id === "Whatsapp_Agent" ? "Probar Mostrador" : "Ver demo", project.demoUrl || cfg.getPagesUrl(project.repo)]);
  }
  const name = id === "Whatsapp_Agent" ? "Mostrador" : project.title.split(/[:(—]/)[0].trim();
  if (project.award) {
    links.push([name + " en Instagram", project.award.instagram], ["Noticia del liceo", project.award.article]);
  }
  links.push(["Código · " + name, cfg.getRepoUrl(project.repo)]);
  return links;
}

function message(text, sources = [], user = false) {
  const box = document.createElement("div");
  if (user) box.className = "chat-user";
  const p = document.createElement("p");
  p.textContent = text;
  box.append(p);
  const links = document.createElement("div");
  links.className = "chat-sources";
  const ids = new Set(sources);
  if (!user && /\beco[- ]?red\b/i.test(text)) ids.add("ecored");
  for (const [name, url] of [...ids].flatMap(linksFor)) {
    if (!url) continue;
    const link = document.createElement("a");
    link.textContent = name;
    link.href = url;
    if (url.startsWith("#")) link.addEventListener("click", () => dialog.close());
    else {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    links.append(link);
  }
  if (links.childElementCount) box.append(links);
  log.append(box);
}

function localAnswer(question) {
  const q = question.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\beco[- ]red\b/g, "ecored");
  const project = projects.find(p => q.includes(p.id.toLowerCase().replaceAll("_", " ")));
  let text, sources;
  if (/contact|telefono|correo|email/.test(q)) {
    text = [cfg.email, cfg.phone].filter(Boolean).join(" · ");
    sources = ["contacto"];
  } else if (/inacap|formacion|estudia|titulo|liceo/.test(q)) {
    text = Array.from(document.querySelectorAll(".cv-education p"), p => p.innerText.replace(/\n/g, " · ")).join("\n");
    sources = ["cv"];
  } else if (project || /mostrador|whatsapp|lumi/.test(q)) {
    const id = /planifia estudio/.test(q) ? "PlanifIA" :
      /planifia|lumi/.test(q) ? "PlanifIA_Seller" :
      /mostrador|whatsapp/.test(q) ? "Whatsapp_Agent" : project.id;
    const selected = projects.find(p => p.id === id);
    text = [selected.summary, selected.award?.result].filter(Boolean).join(" ");
    sources = [id];
  } else {
    text = document.querySelector(".cv-profile p").textContent.trim();
    sources = ["cv", "PlanifIA_Seller", "Whatsapp_Agent"];
  }
  message("Gemini no está disponible ahora. Te dejo información del portafolio.\n\n" + text, sources);
}

async function send(value) {
  const question = value.trim();
  if (!question || request || question.length > 400) return;
  const active = {};
  request = active;
  input.value = "";
  message(question, [], true);
  status.textContent = "Consultando el portafolio…";
  update();
  if (matchMedia("(pointer: fine)").matches) input.focus();
  let timer;
  try {
    const query = import("./gemini.js").then(m => {
      if (active !== request) return null;
      return m.ask(question, history);
    });
    const timeout = new Promise((_, reject) => { timer = setTimeout(reject, 22000); });
    const answer = await Promise.race([query, timeout]);
    if (request !== active) return;
    message(answer.text, answer.sources);
    history = [...history, { pregunta: question.slice(0, 160), respuesta: answer.text.slice(0, 270) }].slice(-2);
  } catch {
    if (request === active) localAnswer(question);
  } finally {
    clearTimeout(timer);
    if (request === active) {
      request = null;
      status.textContent = "";
      update();
    }
  }
}

launcher.hidden = false;
launcher.addEventListener("click", () => {
  dialog.showModal();
  if (matchMedia("(pointer: fine)").matches) input.focus();
});
byId("chat-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", e => {
  if (e.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
});
clear.addEventListener("click", () => {
  request = null;
  history = [];
  log.replaceChildren();
  input.value = status.textContent = "";
  update();
  input.focus();
});
input.addEventListener("input", () => { submit.disabled = !!request || !input.value.trim(); });
form.addEventListener("submit", e => {
  e.preventDefault();
  send(input.value);
});
suggestions.addEventListener("click", e => {
  if (e.target.matches("button")) send(e.target.textContent);
});
