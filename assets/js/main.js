/* ==========================================================
   Nexo TI — scripts do site
   - menu responsivo
   - botão "voltar ao topo"
   - animação de entrada das seções
   - busca e filtro do blog
   - validação do formulário de contato
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ---- Menu mobile ---- */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---- Ano automático no rodapé ---- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---- Voltar ao topo ---- */
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    window.addEventListener("scroll", () => {
      toTop.classList.toggle("show", window.scrollY > 600);
    });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
  }

  /* ---- Animação de entrada ---- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---- Blog: busca + filtro por categoria ---- */
  const search = document.querySelector("#busca");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const posts = document.querySelectorAll("[data-post]");
  const empty = document.querySelector(".empty");
  let activeCat = "todas";

  function normalize(text) {
    return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function applyFilters() {
    const term = search ? normalize(search.value.trim()) : "";
    let visible = 0;
    posts.forEach((post) => {
      const matchCat = activeCat === "todas" || post.dataset.cat === activeCat;
      const matchTerm = !term || normalize(post.textContent).includes(term);
      const show = matchCat && matchTerm;
      post.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (empty) empty.style.display = visible ? "none" : "block";
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCat = btn.dataset.filter;
      applyFilters();
    });
  });
  if (search) search.addEventListener("input", applyFilters);

  /* ---- Formulário de contato ---- */
  const form = document.querySelector("#form-contato");
  if (form) {
    const rules = {
      nome: (v) => v.trim().length >= 3 || "Informe seu nome (mínimo 3 letras).",
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Informe um e-mail válido.",
      assunto: (v) => v !== "" || "Escolha um assunto.",
      mensagem: (v) => v.trim().length >= 10 || "Escreva uma mensagem com pelo menos 10 caracteres.",
    };

    function validateField(input) {
      const rule = rules[input.name];
      if (!rule) return true;
      const result = rule(input.value);
      const field = input.closest(".field");
      const error = field.querySelector(".error");
      if (result === true) {
        field.classList.remove("invalid");
        return true;
      }
      field.classList.add("invalid");
      error.textContent = result;
      return false;
    }

    form.querySelectorAll("input, select, textarea").forEach((input) => {
      input.addEventListener("blur", () => validateField(input));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const inputs = [...form.querySelectorAll("input, select, textarea")];
      const ok = inputs.map(validateField).every(Boolean);
      if (!ok) {
        form.querySelector(".invalid input, .invalid select, .invalid textarea")?.focus();
        return;
      }
      const data = new FormData(form);
      const subject = encodeURIComponent(`[Site Nexo TI] ${data.get("assunto")}`);
      const body = encodeURIComponent(
        `Nome: ${data.get("nome")}\nE-mail: ${data.get("email")}\nEmpresa: ${data.get("empresa") || "-"}\n\n${data.get("mensagem")}`
      );
      document.querySelector(".form-success").classList.add("show");
      form.reset();
      // Site estático (GitHub Pages) não processa formulários no servidor,
      // por isso a mensagem é aberta no programa de e-mail do visitante.
      window.location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
    });
  }
});
