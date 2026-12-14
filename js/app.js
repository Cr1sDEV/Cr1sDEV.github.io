(() => {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG;
  const projects = window.PORTFOLIO_PROJECTS || [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    filter: "all",
    search: "",
    expandedIds: new Set(["Whatsapp_Agent"]),
  };

  /* ========================================================================
     1. Hidratación desde PORTFOLIO_CONFIG
     ======================================================================== */
  function hydrateConfig() {
    if (!cfg) return;

    document.title = `${cfg.name} (@${cfg.handle}) — Producto, IA y Full-Stack`;

    document.querySelectorAll('[data-bind="name"]').forEach((el) => {
      el.textContent = cfg.name;
    });
    document.querySelectorAll('[data-bind="handle"]').forEach((el) => {
      el.textContent = cfg.handle;
    });
    document.querySelectorAll('[data-bind="handleTag"]').forEach((el) => {
      el.textContent = `@${cfg.handle}`;
    });

    const profileUrl = cfg.getGithubProfileUrl();
    document.querySelectorAll('[data-bind-href="githubProfile"]').forEach((el) => {
      el.setAttribute("href", profileUrl);
    });

    const ghBtn = document.querySelector('#contacto [data-bind-href="githubProfile"] span');
    if (ghBtn) {
      ghBtn.textContent = `GitHub (@${cfg.handle})`;
    }

    document.querySelectorAll("[data-bind-repo]").forEach((el) => {
      const repoName = el.getAttribute("data-bind-repo");
      if (repoName) {
        el.setAttribute("href", cfg.getRepoUrl(repoName));
      }
    });

    const avatarEl = document.getElementById("profile-avatar");
    if (avatarEl) {
      avatarEl.addEventListener("error", () => {
        avatarEl.classList.add("is-hidden");
      });
      if (cfg.avatarUrl) {
        avatarEl.src = cfg.avatarUrl;
      }
    }

    const agentDemo = projects.find((p) => p.id === "Whatsapp_Agent")?.demoUrl;
    if (agentDemo) document.getElementById("agent-demo").href = agentDemo;

    const planifiaUrl = projects.find((p) => p.id === "PlanifIA_Seller")?.demoUrl;
    document.querySelectorAll("[data-planifia-web]").forEach((link) => {
      if (planifiaUrl) link.href = planifiaUrl;
    });
    document.querySelectorAll("[data-play-store]").forEach((link) => {
      link.classList.toggle("is-hidden", !cfg.playStoreUrl);
      if (cfg.playStoreUrl) link.href = cfg.playStoreUrl;
    });

    const emailBtn = document.getElementById("contact-email-btn");
    const emailWrap = document.getElementById("contact-email-wrap");
    const emailLink = document.getElementById("contact-email-link");
    if (cfg.email) {
      if (emailBtn) {
        emailBtn.href = `mailto:${cfg.email}`;
        emailBtn.classList.remove("is-hidden");
      }
      if (emailLink) {
        emailLink.href = `mailto:${cfg.email}`;
        emailLink.textContent = cfg.email;
      }
      emailWrap?.classList.remove("is-hidden");
    } else {
      emailBtn?.classList.add("is-hidden");
      emailWrap?.classList.add("is-hidden");
    }

    const phoneWrap = document.getElementById("contact-phone-wrap");
    const phoneLink = document.getElementById("contact-phone-link");
    const whatsappBtn = document.getElementById("contact-whatsapp-btn");
    if (cfg.phone && cfg.getPhoneHref()) {
      if (phoneLink) {
        phoneLink.href = cfg.getPhoneHref();
        phoneLink.textContent = cfg.phone;
      }
      if (phoneWrap) {
        phoneWrap.classList.remove("is-hidden");
      }
      if (whatsappBtn && cfg.getWhatsAppUrl()) {
        whatsappBtn.href = cfg.getWhatsAppUrl();
        whatsappBtn.classList.remove("is-hidden");
      }
    } else {
      phoneWrap?.classList.add("is-hidden");
      whatsappBtn?.classList.add("is-hidden");
    }
  }

  /* ========================================================================
     2. Utilidades y Toast
     ======================================================================== */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  /* ========================================================================
     3. Escenas independientes con pausa y alternativa estática.
     ======================================================================== */
  function initAnimation(stage, canvas, label, loadScene) {
    const poster = canvas.previousElementSibling;
    const toggle = stage.querySelector(".motion-toggle");
    const target = { x: 0, y: 0 };
    let x = 0, y = 0, elapsed = 0, last = 0, frame = 0;
    let visible = false, paused = false, loading = false, failed = false;
    let draw;

    function stop() {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }

    function showPoster() {
      stop();
      canvas.hidden = true;
      poster.hidden = false;
      toggle.hidden = true;
    }

    function fallback() {
      failed = true;
      showPoster();
    }

    function render(now) {
      // Hasta 30 fotogramas por segundo, sin saltos al volver a la pestaña.
      frame = requestAnimationFrame(render);
      if (last && now - last < 32) return;
      elapsed += last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      x += (target.x - x) * 0.24;
      y += (target.y - y) * 0.24;
      if (canvas.hidden) canvas.hidden = false;
      try {
        draw(x, y, elapsed);
        if (!poster.hidden) poster.hidden = true;
        if (toggle.hidden) toggle.hidden = false;
      } catch {
        fallback();
      }
    }

    async function sync() {
      if (failed || reducedMotion.matches) return showPoster();
      if (!visible || document.hidden) return stop();
      toggle.hidden = !draw;
      if (paused || loading || frame) return;
      if (draw) {
        frame = requestAnimationFrame(render);
        return;
      }
      loading = true;
      try {
        if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })) {
          return fallback();
        }
        draw = await loadScene(canvas);
      } catch {
        fallback();
      } finally {
        loading = false;
      }
      sync();
    }

    toggle.addEventListener("click", () => {
      paused = !paused;
      toggle.setAttribute("aria-label", (paused ? "Reanudar" : "Pausar") + " animación de " + label);
      toggle.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
      stop();
      sync();
    });
    function trackPointer(event) {
      if (event.target.closest("button, input")) return;
      const rect = stage.getBoundingClientRect();
      target.x = 2 * (event.clientX - rect.left) / rect.width - 1;
      target.y = 2 * (event.clientY - rect.top) / rect.height - 1;
    }
    stage.addEventListener("pointermove", trackPointer);
    stage.addEventListener("pointerdown", trackPointer);
    stage.addEventListener("pointerleave", () => {
      target.x = target.y = 0;
    });
    canvas.addEventListener("webglcontextlost", fallback);
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    // Descuenta la barra fija y evita dibujar si apenas asoma la escena.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.1;
      sync();
    }, { rootMargin: "-66px 0px 0px", threshold: 0.1 });
    observer.observe(canvas.parentElement);
    return target;
  }

  function initSplitPortrait() {
    const stage = document.getElementById("split-stage");
    const slider = document.getElementById("portrait-split");
    const target = initAnimation(stage, document.getElementById("scene-canvas"), "portada",
      async (canvas) => (await import("./scene.js?v=5")).createScene(canvas));
    initAnimation(document.getElementById("planifia"), document.getElementById("lumi-canvas"), "Lumi",
      async (canvas) => (await import("./lumi.js")).createLumi(canvas));

    function updateSplit() {
      stage.style.setProperty("--split", slider.value + "%");
      slider.setAttribute("aria-valuetext", slider.value + "% anime, " + (100 - slider.valueAsNumber) + "% fotografía");
      target.x = slider.valueAsNumber / 50 - 1;
      target.y = 0;
    }
    slider.addEventListener("input", updateSplit);
    updateSplit();

    // Si falta una de las dos imágenes, muestra la otra a tamaño completo.
    const portrait = stage.querySelector(".portrait-stack");
    portrait.querySelectorAll("img").forEach((img) => {
      function useSinglePortrait() {
        const photo = img.classList.contains("portrait-anime");
        img.hidden = true;
        slider.parentElement.hidden = true;
        slider.value = photo ? "0" : "100";
        portrait.setAttribute("aria-label", photo ? "Retrato de Cristóbal Soto" : "Cristóbal Soto en estilo anime");
        updateSplit();
      }
      if (img.complete && !img.naturalWidth) useSinglePortrait();
      else img.addEventListener("error", useSinglePortrait, { once: true });
    });
  }

  /* ========================================================================
     4. Índice Tipográfico de Proyectos con Acordeón en Línea
     ======================================================================== */
  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const empty = document.getElementById("projects-empty");
    const countEl = document.getElementById("projects-count");
    if (!grid) return;

    const query = state.search.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const matchCat = state.filter === "all" || p.categories.includes(state.filter);
      if (!matchCat) return false;
      if (!query) return true;
      const haystack = [
        p.title,
        p.subtitle,
        p.summary,
        p.description,
        p.repo,
        ...(p.stack || []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    if (countEl) {
      countEl.textContent =
        filtered.length === 1 ? "1 proyecto" : `${filtered.length} proyectos`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (empty) empty.classList.remove("is-hidden");
      return;
    }

    if (empty) empty.classList.add("is-hidden");

    grid.innerHTML = filtered
      .map((p) => {
        const isExpanded = state.expandedIds.has(p.id);
        const repoUrl = cfg ? cfg.getRepoUrl(p.repo) : `#${p.repo}`;
        const demoUrl = p.demoUrl || (p.hasLiveDemo && cfg ? cfg.getPagesUrl(p.repo) : null);
        const extraRepoUrl = p.extraRepo && cfg ? cfg.getRepoUrl(p.extraRepo) : null;
        const drawerId = `drawer-${p.id}`;

        return `
          <article class="project-row ${isExpanded ? "is-expanded" : ""}" data-project-id="${escapeHtml(p.id)}">
            <button
              type="button"
              class="project-row-trigger"
              aria-expanded="${isExpanded ? "true" : "false"}"
              aria-controls="${escapeHtml(drawerId)}"
            >
              <div class="project-row-main">
                <div class="project-row-title-line">
                  <h3 class="project-row-title">${escapeHtml(p.title)}</h3>
                  <span class="project-row-badge">${escapeHtml(p.badge || p.repo)}</span>
                </div>
                <p class="project-row-summary">${escapeHtml(p.summary)}</p>
              </div>

              <div class="project-row-stack">
                ${escapeHtml((p.stack || []).slice(0, 4).join(", "))}
              </div>

              <span class="project-row-action">
                ${isExpanded ? "Ocultar detalle" : "Ver detalle"}
              </span>
            </button>

            <div class="project-drawer" id="${escapeHtml(drawerId)}" ${isExpanded ? "" : "inert"}>
              <div class="project-drawer-inner">
                <div class="project-drawer-content">
                  <div>
                    <p class="project-drawer-desc">${escapeHtml(p.description || p.summary)}</p>
                    ${
                      p.architecture
                        ? `<p class="project-arch-line">${escapeHtml(p.architecture)}</p>`
                        : ""
                    }
                    ${
                      p.highlights && p.highlights.length > 0
                        ? `<ul class="project-highlights">
                            ${p.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
                           </ul>`
                        : ""
                    }
                  </div>

                  <div class="project-drawer-meta">
                    <p class="project-full-stack">
                      <strong>Tecnologías</strong>
                      ${escapeHtml((p.stack || []).join(", "))}
                    </p>

                    <div class="project-drawer-links">
                      <a
                        href="${escapeHtml(repoUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn-editorial btn-editorial-link"
                      >
                        Ver código en GitHub
                      </a>
                      ${
                        extraRepoUrl
                          ? `<a href="${escapeHtml(extraRepoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-editorial btn-editorial-link">${escapeHtml(p.extraRepoLabel || p.extraRepo)}</a>`
                          : ""
                      }
                      ${
                        demoUrl
                          ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-editorial btn-editorial-link">Abrir sitio en vivo</a>`
                          : ""
                      }
                      ${
                        p.id === "PlanifIA_Seller" && cfg && cfg.playStoreUrl
                          ? `<a href="${escapeHtml(cfg.playStoreUrl)}" target="_blank" rel="noopener noreferrer" class="btn-editorial btn-editorial-link">Abrir en Google Play</a>`
                          : ""
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function initProjectsUI() {
    renderProjects();

    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        state.filter = tab.getAttribute("data-filter") || "all";
        renderProjects();
      });
    });

    const searchInput = document.getElementById("project-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.search = searchInput.value;
        renderProjects();
      });
    }

    document.getElementById("reset-filters-btn")?.addEventListener("click", () => {
      state.filter = "all";
      state.search = "";
      if (searchInput) searchInput.value = "";
      document.querySelectorAll(".filter-tab").forEach((b) => {
        const active = b.getAttribute("data-filter") === "all";
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderProjects();
    });

    const grid = document.getElementById("projects-grid");
    if (grid) {
      grid.addEventListener("click", (e) => {
        const trigger = e.target.closest(".project-row-trigger");
        if (!trigger) return;
        const row = trigger.closest(".project-row");
        const id = row?.getAttribute("data-project-id");
        if (!row || !id) return;

        const willExpand = !row.classList.contains("is-expanded");
        row.classList.toggle("is-expanded", willExpand);
        row.querySelector(".project-drawer").inert = !willExpand;
        trigger.setAttribute("aria-expanded", String(willExpand));
        const actionEl = trigger.querySelector(".project-row-action");
        if (actionEl) {
          actionEl.textContent = willExpand ? "Ocultar detalle" : "Ver detalle";
        }
        if (willExpand) {
          state.expandedIds.add(id);
        } else {
          state.expandedIds.delete(id);
        }
      });
    }
  }

  /* ========================================================================
     5. Navegación Móvil, Copiar GitHub e Impresión CV
     ======================================================================== */
  function initNavigationAndExtras() {
    const planButton = document.getElementById("planifia-toggle");
    const detail = document.getElementById("planifia-detail");
    planButton.addEventListener("click", () => {
      detail.hidden = !detail.hidden;
      planButton.setAttribute("aria-expanded", String(!detail.hidden));
      planButton.querySelector("span").textContent = detail.hidden ? "Ver detalles" : "Ocultar detalles";
      if (!detail.hidden) detail.scrollIntoView({ block: "nearest" });
    });

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const nav = document.getElementById("main-nav");
    if (mobileBtn && nav) {
      function setMenu(open) {
        nav.classList.toggle("is-open", open);
        mobileBtn.setAttribute("aria-expanded", String(open));
        mobileBtn.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
        if (open) nav.querySelector("a").focus({ preventScroll: true });
      }
      mobileBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
      document.addEventListener("click", (event) => {
        if (nav.classList.contains("is-open") && !mobileBtn.contains(event.target)) setMenu(false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
          setMenu(false);
          mobileBtn.focus();
        }
      });

      const links = Array.from(nav.querySelectorAll("a"));
      const sections = links.map((link) => document.querySelector(link.hash));
      let previous = -1;
      function markSection() {
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const active = atEnd ? links.length - 1 : sections.findLastIndex(
          (section) => section.getBoundingClientRect().top <= 120
        );
        if (active === previous) return;
        previous = active;
        links.forEach((link, index) => {
          if (index === active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      }
      window.addEventListener("scroll", markSection, { passive: true });
      markSection();
    }

    document.getElementById("copy-github-btn")?.addEventListener("click", async () => {
      const url = cfg ? cfg.getGithubProfileUrl() : "https://github.com/Cr1sDEV";
      try {
        await navigator.clipboard.writeText(url);
        showToast(`Enlace copiado: ${url}`);
      } catch {
        showToast(`GitHub: ${url}`);
      }
    });

    document.getElementById("print-cv-btn")?.addEventListener("click", () => {
      window.print();
    });
  }

  /* ========================================================================
     Inicio
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    hydrateConfig();
    initSplitPortrait();
    initProjectsUI();
    initNavigationAndExtras();
  });
})();
