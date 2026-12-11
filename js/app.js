(() => {
  "use strict";

  const cfg = window.PORTFOLIO_CONFIG;
  const projects = window.PORTFOLIO_PROJECTS || [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  const state = {
    filter: "all",
    search: "",
    expandedIds: new Set(["PlanifIA_Seller"]),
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

    const playBtn = document.getElementById("playstore-link-btn");
    if (playBtn && cfg.playStoreUrl) {
      playBtn.href = cfg.playStoreUrl;
      playBtn.classList.remove("is-hidden");
    }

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
     3. Retrato Dual Interactivo con Inercia (requestAnimationFrame lerp)
     ======================================================================== */
  function initSplitPortrait() {
    const stage = document.getElementById("split-stage");
    const hero = document.getElementById("inicio");
    const mobileBtns = Array.from(document.querySelectorAll(".split-toggle-btn"));
    if (!stage || !hero) return;

    let targetSplit = 50;
    let currentSplit = 50;
    let targetShift = 0;
    let currentShift = 0;
    let rafId = null;

    function updateFacetState(splitValue) {
      if (splitValue > 56) {
        stage.setAttribute("data-active-facet", "product");
      } else if (splitValue < 44) {
        stage.setAttribute("data-active-facet", "code");
      } else {
        stage.setAttribute("data-active-facet", "balanced");
      }
    }

    function applySplit(splitValue, shiftValue) {
      stage.style.setProperty("--split", splitValue.toFixed(2));
      stage.style.setProperty("--shift", `${shiftValue.toFixed(2)}px`);
      updateFacetState(splitValue);
    }

    function tick() {
      currentSplit += (targetSplit - currentSplit) * 0.1;
      currentShift += (targetShift - currentShift) * 0.1;

      applySplit(currentSplit, currentShift);

      if (
        Math.abs(targetSplit - currentSplit) > 0.08 ||
        Math.abs(targetShift - currentShift) > 0.05
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentSplit = targetSplit;
        currentShift = targetShift;
        applySplit(currentSplit, currentShift);
        rafId = null;
      }
    }

    function setSplitTarget(nextSplit, nextShift = 0) {
      targetSplit = Math.max(8, Math.min(92, nextSplit));
      targetShift = nextShift;
      if (reducedMotion) {
        currentSplit = targetSplit;
        currentShift = 0;
        applySplit(currentSplit, 0);
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    if (!isTouchDevice && !reducedMotion) {
      stage.addEventListener(
        "pointermove",
        (e) => {
          const rect = stage.getBoundingClientRect();
          if (rect.width <= 0) return;
          // norm: -1 (izquierda -> producto & IA -> split sube hacia 90%)
          //       +1 (derecha  -> <full-stack> -> split baja hacia 10%)
          const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const norm = (relX - 0.5) * 2;
          const nextSplit = 50 - norm * 40;
          const nextShift = -norm * 10;
          setSplitTarget(nextSplit, nextShift);
        },
        { passive: true }
      );

      stage.addEventListener("pointerleave", () => {
        setSplitTarget(50, 0);
      });
    }

    mobileBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.getAttribute("data-split-target") || "50");
        mobileBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        const shift = val > 50 ? 6 : val < 50 ? -6 : 0;
        setSplitTarget(val, shift);
      });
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
        const demoUrl = p.hasLiveDemo && cfg ? cfg.getPagesUrl(p.repo) : null;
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

            <div class="project-drawer" id="${escapeHtml(drawerId)}">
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
    const mobileBtn = document.getElementById("mobile-menu-btn");
    const nav = document.getElementById("main-nav");
    if (mobileBtn && nav) {
      mobileBtn.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
      nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("is-open");
          mobileBtn.setAttribute("aria-expanded", "false");
        });
      });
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
