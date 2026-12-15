(() => {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG;
  const projects = window.PORTFOLIO_PROJECTS || [];
  const ecoRed = projects.find(project => project.id === "ecored");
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
    document.querySelector('[data-bind="fullName"]').textContent = cfg.fullName || cfg.name;
    document.querySelector('[data-bind="location"]').textContent = cfg.location || "";
    const cvSite = document.querySelector("[data-cv-site]");
    cvSite.href = new URL("/", cfg.getPagesUrl("")).href;
    cvSite.textContent = cvSite.hostname;
    document.querySelector('.cv-contact [data-bind-href="githubProfile"]').textContent = "github.com/" + cfg.githubUsername;
    for (const [selector, value, href] of [
      ["[data-cv-email]", cfg.email, "mailto:" + cfg.email],
      ["[data-cv-phone]", cfg.phone, cfg.getPhoneHref()],
    ]) {
      const link = document.querySelector(selector);
      link.hidden = !value || !href;
      link.textContent = value || "";
      link.href = href;
    }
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
    if (agentDemo) {
      document.querySelectorAll("#agent-demo, [data-agent-demo]").forEach((link) => {
        link.href = agentDemo;
      });
    }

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
  // La banda superior del vídeo es la versión ilustrada. La inferior es
  // la realista. Ambas comparten reloj, incluso durante una pausa o un salto.
  function drawVideoSplit(video, frame, split) {
    if (video.readyState < 2) return;
    const ctx = frame.getContext("2d");
    const { width, height } = frame;
    const cut = Math.round(width * split);
    ctx.clearRect(0, 0, width, height);
    if (cut > 0) ctx.drawImage(video, 0, 0, cut, height, 0, 0, cut, height);
    if (cut < width) {
      ctx.drawImage(video, cut, height, width - cut, height, cut, 0, width - cut, height);
    }
  }

  function initAnimation(stage, label, loadScene) {
    const poster = stage.querySelector(".poster");
    const canvas = stage.querySelector("canvas:not(.video-frame)");
    const video = stage.querySelector("video");
    const frame = stage.querySelector(".video-frame");
    const toggle = stage.querySelector(".motion-toggle");
    const target = { x: 0, y: 0, split: 0.5 };
    let visible = false, paused = reducedMotion.matches, started = false;
    let loading = false, useVideo = !loadScene, draw;
    let x = 0, y = 0, time = 0, last = 0, raf = 0;

    function updateControl() {
      const action = paused ? (started ? "Reanudar" : "Animar 3D") : "Pausar";
      const description = action + " · " + label;
      toggle.hidden = false;
      toggle.title = description;
      toggle.setAttribute("aria-label", description);
      toggle.toggleAttribute("data-start", paused && !started);
      toggle.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
    }

    function stop() {
      cancelAnimationFrame(raf);
      raf = last = 0;
      video.pause();
    }

    function showVideoFrame() {
      if (frame) drawVideoSplit(video, frame, target.split);
      if (!poster.hidden) {
        (frame || video).hidden = false;
        poster.hidden = true;
      }
    }

    function render(now) {
      raf = requestAnimationFrame(render);
      if (last && now - last < 32) return;
      time += last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      if (useVideo) {
        if (video.readyState >= 2) showVideoFrame();
        return;
      }
      x += (target.x - x) * 0.24;
      y += (target.y - y) * 0.24;
      try {
        if (canvas.hidden) canvas.hidden = false;
        draw(x, y, time, target.split);
        if (!poster.hidden) poster.hidden = true;
        started = true;
      } catch {
        switchToVideo();
      }
    }

    function switchToVideo() {
      if (useVideo) return;
      stop();
      useVideo = true;
      canvas.hidden = true;
      poster.hidden = false;
      sync();
    }

    function sync() {
      updateControl();
      if (!visible || paused || document.hidden) return stop();
      if (useVideo) {
        if (!video.src) video.src = video.dataset.src;
        video.play().catch((error) => {
          if (error.name === "AbortError") return;
          paused = true;
          if (error.name === "NotSupportedError") {
            // Reproductores sin VP9 con transparencia.
            poster.hidden = false;
            toggle.hidden = true;
            return;
          }
          updateControl();
        });
      } else if (draw) {
        if (!raf) raf = requestAnimationFrame(render);
      } else if (!loading) {
        loading = true;
        try {
          if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })) {
            return switchToVideo();
          }
          loadScene(canvas).then((renderScene) => {
            draw = renderScene;
            sync();
          }).catch(switchToVideo);
        } catch {
          switchToVideo();
        }
      }
    }

    video.addEventListener("playing", () => {
      if (paused || !visible || document.hidden) return stop();
      started = true;
      showVideoFrame();
      if (frame && !raf) raf = requestAnimationFrame(render);
    });
    canvas?.addEventListener("webglcontextlost", switchToVideo);
    toggle.addEventListener("click", () => {
      paused = !paused;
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
    reducedMotion.addEventListener("change", () => {
      paused = reducedMotion.matches;
      sync();
    });
    document.addEventListener("visibilitychange", sync);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.1;
      sync();
    }, { rootMargin: "-66px 0px 0px", threshold: 0.1 });
    observer.observe(poster.parentElement);

    return (split) => {
      target.split = split;
      target.x = split * 2 - 1;
      target.y = 0;
      if (paused && started) {
        if (useVideo) showVideoFrame();
        else draw(x, y, time, split);
      }
    };
  }

  function initSplitPortrait() {
    const stage = document.getElementById("split-stage");
    const slider = document.getElementById("portrait-split");
    const setSplit = initAnimation(stage, "portada",
      async (canvas) => (await import("./scene.js?v=6")).createScene(canvas));
    initAnimation(document.getElementById("mostrador"), "Mostrador");
    initAnimation(document.getElementById("planifia"), "Lumi",
      async (canvas) => (await import("./lumi.js")).createLumi(canvas));

    function updateSplit() {
      const percent = slider.valueAsNumber;
      stage.style.setProperty("--split", percent + "%");
      slider.setAttribute("aria-valuetext", percent + "% anime, " + (100 - percent) + "% fotografía");
      setSplit(percent / 100);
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
  function externalLink(url, label) {
    return `<a class="project-news-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}<svg class="icon" aria-hidden="true"><use href="#external"/></svg></a>`;
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const empty = document.getElementById("projects-empty");
    const countEl = document.getElementById("projects-count");
    if (!grid) return;

    const query = state.search.trim().toLowerCase().replace(/\beco[- ]red\b/g, "ecored");
    const filtered = projects.filter((p) => {
      const matchCat = state.filter === "all" || p.categories.includes(state.filter);
      if (!matchCat) return false;
      if (!query) return true;
      const haystack = [
        p.title,
        p.subtitle,
        p.summary,
        p.description,
        p.award?.result,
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
        const description = escapeHtml(p.description || p.summary);

        return `
          <article class="project-row ${isExpanded ? "is-expanded" : ""}" data-project-id="${escapeHtml(p.id)}">
            <div class="project-row-head">
              <div class="project-row-main">
                <div class="project-row-title-line">
                  <h3 class="project-row-title">${p.award ? externalLink(p.award.instagram, p.title) : escapeHtml(p.title)}</h3>
                  <span class="project-row-badge">${escapeHtml(p.badge || p.repo)}</span>
                </div>
                <p class="project-row-summary">${escapeHtml(p.summary)}</p>
                ${p.award ? `
                  <div class="project-award">
                    <strong>${escapeHtml(p.award.result)}</strong>
                    ${externalLink(p.award.instagram, "Ver en Instagram")}
                    ${externalLink(p.award.article, "Noticia del liceo")}
                  </div>` : ""}
              </div>

              <div class="project-row-stack">
                ${escapeHtml((p.stack || []).slice(0, 4).join(", "))}
              </div>

              <button class="project-row-trigger" type="button" aria-expanded="${isExpanded}"
                      aria-controls="${escapeHtml(drawerId)}">
                <span class="project-row-action">${isExpanded ? "Ocultar detalle" : "Ver detalle"}</span>
                <span class="visually-hidden"> de ${escapeHtml(p.title)}</span>
              </button>
            </div>

            <div class="project-drawer" id="${escapeHtml(drawerId)}" ${isExpanded ? "" : "inert"}>
              <div class="project-drawer-inner">
                <div class="project-drawer-content">
                  <div>
                    <p class="project-drawer-desc">${ecoRed?.award && description.includes("EcoRed")
                      ? description.replaceAll("EcoRed", externalLink(ecoRed.award.instagram, "EcoRed"))
                      : description}</p>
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
                    ${p.photo ? `
                      <figure class="project-photo">
                        <img src="${escapeHtml(p.photo.src)}" alt="${escapeHtml(p.photo.alt)}"
                             width="2048" height="1638" loading="lazy" decoding="async">
                        <figcaption>${escapeHtml(p.photo.caption)}</figcaption>
                      </figure>` : ""}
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

    const pageTitle = document.title;
    window.addEventListener("beforeprint", () => {
      document.title = "CV - " + document.getElementById("cv-name").textContent;
    });
    window.addEventListener("afterprint", () => { document.title = pageTitle; });
    document.getElementById("print-cv-btn")?.addEventListener("click", () => window.print());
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
