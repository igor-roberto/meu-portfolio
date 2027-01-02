let categoriaAtual = "Todos";
let termoBusca = "";

document.addEventListener("DOMContentLoaded", () => {
  configurarTema();
  configurarAbas();
  configurarBusca();
  configurarModal();

  if (typeof POSTS !== "undefined" && Array.isArray(POSTS)) {
    renderizarCategorias();
    renderizarPosts();
  } else {
    const postsEl = document.getElementById("posts-container");
    if (postsEl) {
      postsEl.innerHTML = `<p style="color: var(--text-muted);">Erro: arquivo <strong>posts.js</strong> não encontrado ou com erro de sintaxe.</p>`;
    }
  }

  if (typeof PERFIL !== "undefined" && PERFIL) {
    renderizarPerfil();
  } else {
    const perfilEl = document.getElementById("profile-container");
    if (perfilEl) {
      perfilEl.innerHTML = `<div class="li-card"><p style="color: var(--text-muted);">Erro: arquivo <strong>profile.js</strong> não encontrado ou com erro de sintaxe. Confira se ele está na mesma pasta do <code>index.html</code>.</p></div>`;
    }
  }
});

/* TEMA CLARO / ESCURO */
function configurarTema() {
  const html = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;

  const salvo = localStorage.getItem("theme") || "light";
  aplicarTema(salvo);

  btn.addEventListener("click", () => {
    const proximo = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    aplicarTema(proximo);
    localStorage.setItem("theme", proximo);
  });

  function aplicarTema(tema) {
    html.setAttribute("data-theme", tema);
    btn.textContent = tema === "dark" ? "☀️" : "🌙";
  }
}

/* ABAS */
function configurarAbas() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-btn");
    if (btn && btn.dataset.tab) {
      const alvo = btn.dataset.tab;
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      document.querySelectorAll(".tab-section").forEach((sec) => {
        sec.classList.toggle("active", sec.id === `tab-${alvo}`);
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const logo = e.target.closest("#brand-logo");
    if (logo) {
      e.preventDefault();
      const learningBtn = document.querySelector('.nav-btn[data-tab="learning"]');
      if (learningBtn) learningBtn.click();
    }
  });
}

/* LEARNING: CATEGORIAS E BUSCA */
function renderizarCategorias() {
  const select = document.getElementById("category-select");
  if (!select || typeof POSTS === "undefined") return;

  // Conta quantos posts existem em cada categoria
  const contagem = {};
  POSTS.forEach((p) => {
    contagem[p.categoria] = (contagem[p.categoria] || 0) + 1;
  });

  const categorias = Object.keys(contagem).sort();

  select.innerHTML =
    `<option value="Todos">Todas as categorias (${POSTS.length})</option>` +
    categorias
      .map(
        (cat) =>
          `<option value="${cat}" ${cat === categoriaAtual ? "selected" : ""}>${cat} (${contagem[cat]})</option>`
      )
      .join("");

  select.onchange = (e) => {
    categoriaAtual = e.target.value;
    renderizarPosts();
  };
}

function configurarBusca() {
  const input = document.getElementById("search-input");
  if (!input) return;

  const executarBusca = () => {
    termoBusca = input.value.trim().toLowerCase();
    renderizarPosts();
  };

  input.addEventListener("input", executarBusca);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      executarBusca();
    }
  });
}

function renderizarPosts() {
  const container = document.getElementById("posts-container");
  if (!container || typeof POSTS === "undefined") return;

  const filtrados = POSTS.filter((post) => {
    const matchCat = categoriaAtual === "Todos" || post.categoria === categoriaAtual;
    const textoCompleto = `${post.titulo} ${post.resumo} ${post.categoria} ${post.conteudo || ""}`.toLowerCase();
    const matchBusca = !termoBusca || textoCompleto.includes(termoBusca);
    return matchCat && matchBusca;
  });

  if (filtrados.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted);">Nenhum post encontrado para "${termoBusca}".</p>`;
    return;
  }

  container.innerHTML = filtrados
    .map(
      (post) => `
      <div class="post-card" data-post-id="${post.id}">
        <div>
          <div class="post-meta">
            <span class="badge">${post.categoria}</span>
            <span class="post-date">${post.data}</span>
          </div>
          <h2>${post.titulo}</h2>
          <p>${post.resumo}</p>
        </div>
        <div class="card-footer">
          <span>${post.tempoLeitura} de leitura</span>
          <span>Ler artigo →</span>
        </div>
      </div>
    `
    )
    .join("");
}

/* MODAL (Abrir e Fechar com delegação de eventos) */
function abrirArtigo(id) {
  
  if (typeof POSTS === "undefined") return;
  const post = POSTS.find((p) => p.id === id);
  if (!post) return;

  const videosHtml =
    post.videos && post.videos.length
      ? `<h4>Vídeos recomendados (YouTube)</h4>
         <ul class="resource-list">
           ${post.videos.map((v) => `<li><a href="${v.url}" target="_blank" rel="noopener">▶ ${v.titulo}</a></li>`).join("")}
         </ul>`
      : "";

  const cursosHtml =
    post.cursos && post.cursos.length
      ? `<h4>Cursos e materiais relacionados</h4>
         <ul class="resource-list">
           ${post.cursos.map((c) => `<li><a href="${c.url}" target="_blank" rel="noopener">🎓 ${c.titulo}</a></li>`).join("")}
         </ul>`
      : "";

  const modalBody = document.getElementById("modal-body");
  const modal = document.getElementById("article-modal");
  if (!modalBody || !modal) return;

  modalBody.innerHTML = `
    <span class="badge">${post.categoria}</span>
    <h1 class="article-title">${post.titulo}</h1>
    <p class="article-subtitle">${post.resumo} • ${post.data} • ${post.tempoLeitura}</p>
    <div class="article-body">${post.conteudo}</div>
    ${videosHtml || cursosHtml ? `<div class="resources-box">${videosHtml}${cursosHtml}</div>` : ""}
  `;

  inicializarChecklist(modalBody, post.id);

  modal.classList.remove("hidden");
  modal.style.display = "flex";
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function inicializarChecklist(container, postId) {
  const checkboxes = container.querySelectorAll(".checklist-checkbox[data-check-id]");
  if (!checkboxes.length) return;

  const storageKey = `checklist:${postId}`;
  let salvos = {};
  try {
    salvos = JSON.parse(localStorage.getItem(storageKey) || "{}");
  } catch {
    salvos = {};
  }

  checkboxes.forEach((cb) => {
    const itemId = cb.dataset.checkId;
    cb.checked = Boolean(salvos[itemId]);
    cb.addEventListener("change", () => {
      salvos[itemId] = cb.checked;
      try {
        localStorage.setItem(storageKey, JSON.stringify(salvos));
      } catch {
        // ignora erro de armazenamento (ex.: modo privado restrito)
      }
    });
  });
}

function fecharModal() {
  const modal = document.getElementById("article-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function configurarModal() {
  document.addEventListener("click", (e) => {
    // Abrir outro post via link interno dentro de um artigo
    const postLink = e.target.closest("a[data-open-post]");
    if (postLink && postLink.dataset.openPost) {
      e.preventDefault();
      abrirArtigo(postLink.dataset.openPost);
      const modal = document.getElementById("article-modal");
      if (modal) modal.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Abrir ao clicar no card
    const card = e.target.closest(".post-card");
    if (card && card.dataset.postId) {
      abrirArtigo(card.dataset.postId);
      return;
    }

    // Fechar no botão X ou no fundo escuro
    if (e.target.closest("#modal-close") || e.target.id === "modal-backdrop") {
      e.preventDefault();
      e.stopPropagation();
      fecharModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharModal();
  });
}

/* SOBRE MIM (Estilo LinkedIn) */
function renderizarPerfil() {
  const container = document.getElementById("profile-container");
  if (!container || typeof PERFIL === "undefined") return;

  const experienciasHtml = (PERFIL.experiencias || [])
    .map((exp) => {
      const variosCargos = exp.cargos && exp.cargos.length > 1;

      const cargosHtml = (exp.cargos || [])
        .map(
          (c) => `
          <div class="${variosCargos ? "li-subrole" : ""}">
            <h3>${c.titulo}</h3>
            ${!variosCargos ? `<p class="li-subtitle">${exp.empresa} · ${exp.tipo}</p><p class="li-meta">${exp.local}</p>` : ""}
            <p class="li-meta">${c.periodo}</p>
            ${c.resumo ? `<p class="li-subtitle">${c.resumo}</p>` : ""}
            ${c.subtitulo && c.bullets && c.bullets.length ? `<p class="li-group-title">${c.subtitulo}</p>` : ""}
            ${
              c.bullets && c.bullets.length
                ? `<ul class="li-list">${c.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
                : ""
            }
            ${
              c.subBullets && c.subBullets.length
                ? `<p class="li-group-title">${c.subtitulo || ""}</p>
                   <ul class="li-list">${c.subBullets.map((sb) => `<li>${sb}</li>`).join("")}</ul>`
                : ""
            }
            ${c.skills ? `<p class="skills-line">💎 <strong>Skills:</strong> ${c.skills}</p>` : ""}
          </div>
        `
        )
        .join("");

      return `
        <div class="li-item">
          <div class="li-logo">${exp.sigla}</div>
          <div class="li-details">
            ${
              variosCargos
                ? `<h3>${exp.empresa}</h3>
                   <p class="li-meta">${exp.tipo} • ${exp.local}</p>
                   <div class="li-subroles">${cargosHtml}</div>`
                : cargosHtml
            }
          </div>
        </div>
      `;
    })
    .join("");

  const educacaoHtml = (PERFIL.educacao || [])
    .map(
      (ed) => `
      <div class="li-item">
        <div class="li-logo">${ed.sigla}</div>
        <div class="li-details">
          <h3>${ed.instituicao}</h3>
          <p class="li-subtitle">${ed.curso}</p>
          <p class="li-meta">${ed.periodo}</p>
          ${
            ed.detalhes && ed.detalhes.length
              ? `<ul class="li-list">${ed.detalhes.map((d) => `<li>${d}</li>`).join("")}</ul>`
              : ""
          }
        </div>
      </div>
    `
    )
    .join("");

  const renderizarLogo = (logo, sigla, alt) =>
    logo
      ? `<img src="${logo}" alt="${alt}" loading="lazy" />`
      : sigla;

  const certsHtml = (PERFIL.certificacoes || [])
    .map(
      (cert) => `
      <div class="li-item">
        <div class="li-logo">${renderizarLogo(cert.logo, cert.sigla, cert.emissor)}</div>
        <div class="li-details">
          <h3>${cert.nome}</h3>
          <p class="li-subtitle">${cert.emissor}</p>
          <p class="li-meta">${cert.data}</p>
          ${cert.credencialId ? `<p class="li-meta">Credential ID: ${cert.credencialId}</p>` : ""}
          ${cert.skills ? `<p class="skills-line"><strong>Skills:</strong> ${cert.skills}</p>` : ""}
          <a class="cred-btn" href="${cert.link || "#"}" target="_blank" rel="noopener">
            Show credential ↗
          </a>
        </div>
      </div>
    `
    )
    .join("");

  container.innerHTML = `
    <div class="li-card profile-header">
      <div>
        <h1>${PERFIL.nome}</h1>
        <p class="profile-role">${PERFIL.cargo}</p>
        <p class="profile-location">📍 ${PERFIL.localizacao}</p>
        <p class="profile-bio">${PERFIL.bio}</p>
      </div>
      <div class="social-links">
        ${(PERFIL.links || []).map((l) => `<a class="social-btn" href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`).join("")}
        ${PERFIL.curriculo ? `<a class="social-btn social-btn-primary" href="${PERFIL.curriculo}" download>Currículo ↓</a>` : ""}
      </div>
    </div>

    <details class="li-card li-accordion">
      <summary>
        <h2>Experience <span class="acc-count">(${(PERFIL.experiencias || []).length})</span></h2>
        <span class="acc-chevron">▾</span>
      </summary>
      <div class="acc-content">
        ${experienciasHtml}
      </div>
    </details>

    <details class="li-card li-accordion">
      <summary>
        <h2>Education <span class="acc-count">(${(PERFIL.educacao || []).length})</span></h2>
        <span class="acc-chevron">▾</span>
      </summary>
      <div class="acc-content">
        ${educacaoHtml}
      </div>
    </details>

    <details class="li-card li-accordion">
      <summary>
        <h2>Licenses &amp; certifications <span class="acc-count">(${(PERFIL.certificacoes || []).length})</span></h2>
        <span class="acc-chevron">▾</span>
      </summary>
      <div class="acc-content">
        ${certsHtml}
      </div>
    </details>
  `;
}