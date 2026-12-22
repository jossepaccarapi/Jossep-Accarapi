/* =====================================================================
   TAPPEAME E.I.R.L. — Navegación por páginas
   Cada opción del menú muestra su propia "página" (solo sus secciones)
   en lugar de desplazarse hacia abajo. Funciona con los enlaces #ancla
   del sitio, con los botones Atrás/Adelante del navegador y al recargar.
   ===================================================================== */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // página (id del menú)  →  secciones que se muestran en ella
  const PAGINAS = {
    "inicio":       ["inicio"],
    "empresa":      ["empresa", "publico"],
    "como-funciona":["como-funciona", "proceso"],
    "producto":     ["producto", "beneficios"],
    "disenos":      ["disenos"],
    "precios":      ["precios"],
    "pedir":        ["pedir", "seguimiento"],
    "impacto":      ["impacto", "legal"],
    "galeria":      ["galeria"],
    "faq":          ["faq"],
    "contacto":     ["contacto"]
  };
  const seccionAPagina = {};
  Object.entries(PAGINAS).forEach(([p, secs]) => secs.forEach(s => { seccionAPagina[s] = p; }));

  let actual = null;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function irArriba(el) {
    const raiz = document.documentElement, antes = raiz.style.scrollBehavior;
    raiz.style.scrollBehavior = "auto";
    if (el) el.scrollIntoView({ block: "start" }); else window.scrollTo(0, 0);
    raiz.style.scrollBehavior = antes;
  }

  function mostrar(hash, desdeHistorial) {
    const id = (hash || "").replace(/^#/, "") || "inicio";
    let destino = document.getElementById(id);
    // ¿a qué página pertenece? (la sección misma o la sección que contiene al elemento)
    let pagina = seccionAPagina[id];
    if (!pagina && destino) {
      const sec = destino.closest("main > section[id]");
      if (sec) pagina = seccionAPagina[sec.id];
    }
    if (!pagina) {
      if (destino) return;                    // diálogos u otros elementos fuera de las páginas: no tocar
      pagina = "inicio"; destino = null;
    }
    const cambia = pagina !== actual;
    if (cambia) {
      // cada bloque de <main> pertenece a la página de su sección (o de la sección anterior, si no tiene id propio)
      let previa = "inicio";
      [...document.querySelector("main").children].forEach(s => {
        const suya = seccionAPagina[s.id] || previa; previa = suya;
        const ver = suya === pagina;
        s.classList.toggle("pg-oculta", !ver);
        if (ver && !reducido) { s.classList.remove("pg-entra"); void s.offsetWidth; s.classList.add("pg-entra"); }
      });
      actual = pagina;
      // marcar la opción del menú
      $$("#nav-principal a").forEach(a => {
        if (a.getAttribute("href") === "#" + pagina) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
      // título de la pestaña
      const enlace = $(`#nav-principal a[href="#${pagina}"]`);
      document.title = (enlace && pagina !== "inicio" ? enlace.textContent.trim() + " · " : "") + "Tappeame E.I.R.L. · Placas NFC y QR";
    }
    // si el destino es la primera sección de la página, subir al inicio; si no, ir a esa parte
    const primera = PAGINAS[pagina][0];
    if (!destino || id === primera) irArriba(null); else irArriba(destino);
    if (cambia && !desdeHistorial) { const m = $("#contenido"); if (m) m.focus({ preventScroll: true }); }
  }

  // Un clic en cualquier enlace #ancla de las páginas cambia de página
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href^='#']");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute("href").slice(1);
    if (!id || !(seccionAPagina[id] || (document.getElementById(id) && document.getElementById(id).closest("main > section[id]")))) return;
    e.preventDefault();
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    mostrar("#" + id);
  });
  window.addEventListener("popstate", () => mostrar(location.hash, true));
  window.addEventListener("hashchange", () => mostrar(location.hash, true));

  // API mínima para otros scripts (por ejemplo, el carrito)
  window.TappeamePaginas = { ir: h => { history.pushState(null, "", h); mostrar(h); } };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => mostrar(location.hash, true));
  else mostrar(location.hash, true);
})();
