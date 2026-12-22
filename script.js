
/* =================================================================
   A. CONFIGURACIÓN EDITABLE
   Reemplace los valores vacíos antes de publicar el sitio.
   ================================================================= */
const CONFIG = {
  whatsapp: "",   // Configure aquí el número de WhatsApp en formato 519XXXXXXXX (sin +, espacios ni guiones)
  correo: "contacto@tapreviewjuliaca.pe",     // Correo de atención
  mensajeWA: "Hola, deseo recibir información académica sobre las placas NFC de Tappeame.",
  precioReferencial: 99.00,
  igv: 0.18
};

(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const soles = n => "S/ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- Almacenamiento local seguro ---------- */
  const almacen = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Notificación breve ---------- */
  let tTimer;
  function avisar(texto) {
    const t = $("#toast"); t.textContent = texto; t.classList.add("visible");
    clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove("visible"), 3200);
  }

  /* ---------- B. DATOS DEL CONTENIDO (fuente: informe del proyecto) ---------- */
  const IMG = { rest: "img/foto-producto.jpg", barb: "img/galeria-barb.jpg", hotel: "img/foto-hero.jpg", gym: "img/galeria-gym.jpg" };

  const DISENOS = [
    { id: "restaurante", nombre: "Restaurante", img: IMG.rest, alt: "Placa Tappeame terracota y verde con paisaje de montañas sobre la caja de un restaurante",
      texto: "Tonos terracota y verde inspirados en el paisaje altiplánico, ubicada en la caja.", enlace: "Reseñas de Google o menú digital", placas: "1 a 4 por negocio",
      puntos: ["Cada caja o mesa puede tener su placa.", "Acceso al menú sin imprimir cartas nuevas.", "QR de respaldo para teléfonos sin NFC."] },
    { id: "barberia", nombre: "Barbería", img: IMG.barb, alt: "Placa Tappeame negra con detalles dorados sobre el mostrador de una barbería",
      texto: "Fondo negro con acabados dorados que acompañan una estética sobria.", enlace: "Instagram o WhatsApp de reservas", placas: "1 por negocio",
      puntos: ["Lleva al cliente a los trabajos publicados.", "Reservas por WhatsApp sin digitar el número.", "Diseño alineado con la decoración del local."] },
    { id: "hotel", nombre: "Hotel", img: IMG.hotel, alt: "Placa Tappeame azul y blanca sobre el mostrador de recepción de un hotel",
      texto: "Azul y blanco en acrílico translúcido, ubicada en el punto de salida del huésped.", enlace: "Reseñas de Google o WhatsApp de reservas", placas: "1 a 2 por negocio",
      puntos: ["El huésped opina cuando la experiencia está fresca.", "Útil para el flujo turístico de Puno.", "Ubicación del hospedaje a un toque."] },
    { id: "gimnasio", nombre: "Gimnasio", img: IMG.gym, alt: "Placa Tappeame negra con verde lima sobre el mostrador de un gimnasio",
      texto: "Negro y verde lima que comunican energía, en la recepción o el ingreso.", enlace: "Instagram o reseñas de Google", placas: "1 a 2 por negocio",
      puntos: ["Lleva a horarios, retos y promociones.", "Refuerza la comunidad del gimnasio.", "Resistente al uso diario en recepción."] }
  ];

  // Ilustración vectorial de una placa (para rubros sin imagen conceptual)
  function placaSVG(c, etiqueta) {
    let qr = "";
    let s = c.semilla;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) {
      const finder = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8);
      if (!finder && rnd() > .5) qr += `<rect x="${262 + x * 6.6}" y="${150 + y * 6.6}" width="6.6" height="6.6"/>`;
    }
    const fnd = (x, y) => `<rect x="${x}" y="${y}" width="26" height="26" fill="none" stroke="#111" stroke-width="5"/><rect x="${x + 8}" y="${y + 8}" width="10" height="10"/>`;
    return `<svg viewBox="0 0 480 480" role="img" aria-label="${etiqueta}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="g${c.semilla}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.fondo1}"/><stop offset="1" stop-color="${c.fondo2}"/></linearGradient></defs>
      <rect width="480" height="480" fill="url(#g${c.semilla})"/>
      <circle cx="390" cy="90" r="120" fill="${c.luz}" opacity=".35"/>
      <rect x="0" y="380" width="480" height="100" fill="${c.mesa}"/>
      <rect x="92" y="62" width="296" height="300" rx="22" fill="${c.placa}" stroke="rgba(255,255,255,.6)" stroke-width="3"/>
      <rect x="92" y="290" width="296" height="72" rx="0" fill="${c.banda}"/><rect x="92" y="340" width="296" height="22" rx="0" fill="${c.banda}"/>
      <text x="240" y="122" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="700" font-size="34" fill="${c.texto}">Tap<tspan fill="${c.texto2}">peame</tspan></text>
      <circle cx="172" cy="194" r="48" fill="${c.disco}"/>
      <g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M160 178a20 20 0 0 1 0 32"/><path d="M174 168a34 34 0 0 1 0 52"/><path d="M188 158a48 48 0 0 1 0 72"/></g>
      <rect x="252" y="140" width="106" height="106" rx="8" fill="#fff" stroke="${c.disco}" stroke-width="3"/>
      <g fill="#111">${qr}${fnd(262, 150)}${fnd(322, 150)}${fnd(262, 210)}</g>
      <text x="240" y="322" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="500" font-size="17" fill="#fff">${c.lema}</text>
      <rect x="70" y="362" width="340" height="34" rx="6" fill="#9A6A43"/><rect x="70" y="362" width="340" height="6" fill="#B98559"/>
    </svg>`;
  }

  const GALERIA = [
    { nombre: "Restaurantes", img: IMG.rest, alt: DISENOS[0].alt, desc: "Placa para caja o mesa con acceso a reseñas o menú digital.", beneficio: "El comensal llega a la ficha de reseñas o al menú sin buscar el local.", fuente: "Diseño conceptual elaborado para fines académicos." },
    { nombre: "Barberías", img: IMG.barb, alt: DISENOS[1].alt, desc: "Diseño sobrio para el mostrador, enlazado a Instagram o WhatsApp.", beneficio: "Reservas y trabajos publicados a un toque.", fuente: "Diseño conceptual elaborado para fines académicos." },
    { nombre: "Hoteles", img: IMG.hotel, alt: DISENOS[2].alt, desc: "Placa para recepción, en el punto de salida del huésped.", beneficio: "Facilita que el huésped deje su opinión al terminar la estadía.", fuente: "Diseño conceptual elaborado para fines académicos." },
    { nombre: "Gimnasios", img: IMG.gym, alt: DISENOS[3].alt, desc: "Placa para la recepción o el ingreso del gimnasio.", beneficio: "Conecta con horarios, retos y promociones en Instagram.", fuente: "Diseño conceptual elaborado para fines académicos." },
    { nombre: "Cafeterías", svg: { semilla: 11, fondo1: "#F6E9DA", fondo2: "#E8D2BB", luz: "#FFF6E8", mesa: "#6B4A33", placa: "#FFF9F2", banda: "#6F4A2F", texto: "#6F4A2F", texto2: "#2E5E4E", disco: "#6F4A2F", lema: "Déjanos tu reseña" }, desc: "Placa cálida para barra o caja, con acceso a reseñas o menú.", beneficio: "El cliente consulta la carta o deja su opinión mientras espera.", fuente: "Ilustración vectorial elaborada para fines académicos." },
    { nombre: "Tiendas", svg: { semilla: 23, fondo1: "#E3F3F1", fondo2: "#C9E6E2", luz: "#FFFFFF", mesa: "#3E5C63", placa: "#FFFFFF", banda: "#0F6C68", texto: "#0F6C68", texto2: "#13306B", disco: "#0F6C68", lema: "Mira nuestro catálogo" }, desc: "Placa para mostrador enlazada al catálogo de WhatsApp Business.", beneficio: "El cliente revisa productos y escribe sin digitar números.", fuente: "Ilustración vectorial elaborada para fines académicos." },
    { nombre: "Clínicas y consultorios", svg: { semilla: 37, fondo1: "#EEF4FC", fondo2: "#D9E6F7", luz: "#FFFFFF", mesa: "#8CA3C4", placa: "#FFFFFF", banda: "#1C5BC2", texto: "#13306B", texto2: "#1C5BC2", disco: "#1C5BC2", lema: "Agenda tu cita" }, desc: "Placa sobria para recepción, enlazada a citas por WhatsApp.", beneficio: "Contacto para citas sin errores de número.", fuente: "Ilustración vectorial elaborada para fines académicos." },
    { nombre: "Negocios presenciales", svg: { semilla: 53, fondo1: "#E8EDF6", fondo2: "#CDD8EA", luz: "#FFFFFF", mesa: "#4E5A74", placa: "#13306B", banda: "#2F7FE8", texto: "#FFFFFF", texto2: "#9EC3FF", disco: "#2F7FE8", lema: "Encuéntranos en Maps" }, desc: "Diseño base adaptable a cualquier negocio con atención al público.", beneficio: "Ubicación, reseñas o contacto, según el enlace que elija el negocio.", fuente: "Ilustración vectorial elaborada para fines académicos." }
  ];

  const PROCESO = [
    ["El negocio envía su nombre, logo y enlace", "Registramos el pedido y el enlace oficial que desea mostrar.", "10 min"],
    ["Verificamos el enlace", "Confirmamos que la ficha o el número pertenecen al negocio.", "5 min"],
    ["Generamos el código QR", "Con la misma dirección que tendrá el chip.", "5 min"],
    ["Configuramos el chip NFC", "Grabamos la URL y la leemos con el lector para comprobarla.", "5 min"],
    ["Personalizamos la placa", "Diseño aprobado por el cliente, impresión UV y montaje en la base.", "2 a 3 días por lote"],
    ["Probamos en distintos celulares", "Un Android, un iPhone y un tercer equipo, con NFC y QR.", "5 min"],
    ["Entregamos e instalamos", "Bloqueamos el chip tras la conformidad y explicamos el uso al personal. Desde ese momento, el cliente acerca su celular o escanea el QR.", "20 min"]
  ];

  const SEGMENTOS = [
    ["i-menu-digital", "Restaurantes y cafeterías", "Reseñas, menú digital y pedidos.", "1 a 4 placas", "Prioridad alta"],
    ["i-pin", "Hoteles y hospedajes", "Reseñas, ubicación y reservas.", "1 a 2 placas", "Prioridad alta"],
    ["i-camara", "Barberías y salones", "Reservas y redes sociales.", "1 placa", "Prioridad media"],
    ["i-gente", "Gimnasios", "Comunidad, horarios y reseñas.", "1 a 2 placas", "Prioridad media"],
    ["i-tienda", "Tiendas y comercios", "Catálogo y contacto.", "1 placa", "Prioridad media"],
    ["i-escudo", "Clínicas y consultorios", "Citas y confianza del paciente.", "1 a 2 placas", "Prioridad media"]
  ];

  const FAQ = [
    ["¿Tappeame ya vende placas?", "No. Es un proyecto académico en etapa de planificación. Este sitio no recibe pedidos ni pagos."],
    ["¿Mis clientes necesitan instalar una aplicación?", "No. El celular abre el enlace en su navegador al acercarse a la placa. El QR funciona con la cámara de cualquier teléfono."],
    ["¿Qué pasa si mi celular no tiene NFC?", "Se usa el código QR impreso, que lleva al mismo enlace."],
    ["¿La placa garantiza reseñas positivas?", "No. La placa solo facilita el acceso; cada cliente decide libremente si opina y qué opina. Tampoco se ofrecen incentivos a cambio de reseñas."],
    ["¿Qué enlaces puede abrir?", "Tu ficha de reseñas de Google, Google Maps, WhatsApp, Instagram, un menú digital, un catálogo o tu página de información."],
    ["¿Qué pasa si cambio mi número o mi enlace?", "La propuesta incluye una reprogramación gratuita durante los 12 meses de garantía, siempre que el cambio lo solicite por escrito el titular del negocio."],
    ["¿Cuánto tardaría la entrega?", "El plazo propuesto es de 5 a 7 días hábiles desde la aprobación del diseño, sujeto a stock."],
    ["¿Dónde se atendería?", "En Juliaca y Puno, con instalación en el local y consultas por WhatsApp."]
  ];

  /* ---------- C. RENDER DE CONTENIDO ---------- */
  function pintarDisenos() {
    const tabs = $("#pestanas"), paneles = $("#paneles");
    DISENOS.forEach((d, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pestana"; b.id = "tab-" + d.id; b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "panel-" + d.id); b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.tabIndex = i === 0 ? 0 : -1; b.textContent = d.nombre; tabs.appendChild(b);
      const p = document.createElement("div");
      p.className = "panel-diseno"; p.id = "panel-" + d.id; p.setAttribute("role", "tabpanel");
      p.setAttribute("aria-labelledby", "tab-" + d.id); p.tabIndex = 0; if (i) p.hidden = true;
      p.innerHTML = `<div class="foto"><img src="${d.img}" alt="${d.alt}" width="820" height="760" loading="lazy"></div>
        <div><h3 style="font-size:var(--step-2)">${d.nombre}</h3><p>${d.texto}</p>
        <ul class="lista-check">${d.puntos.map(t => `<li><svg width="18" height="18" aria-hidden="true"><use href="#i-check"/></svg>${t}</li>`).join("")}</ul>
        <div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:1.3rem"><span class="etiqueta">Enlace sugerido: ${d.enlace}</span><span class="etiqueta">${d.placas}</span></div>
        <a class="btn" href="#contacto">Consultar este diseño</a></div>`;
      paneles.appendChild(p);
    });
    const lista = $$(".pestana", tabs);
    function activar(i, foco) {
      lista.forEach((t, j) => {
        const sel = i === j; t.setAttribute("aria-selected", sel); t.tabIndex = sel ? 0 : -1;
        const panel = $("#" + t.getAttribute("aria-controls")); panel.hidden = !sel;
        if (sel && !reducido) { panel.classList.remove("entrando"); void panel.offsetWidth; panel.classList.add("entrando"); }
      });
      if (foco) lista[i].focus();
    }
    tabs.addEventListener("click", e => { const t = e.target.closest(".pestana"); if (t) activar(lista.indexOf(t)); });
    tabs.addEventListener("keydown", e => {
      const i = lista.indexOf(document.activeElement); if (i < 0) return;
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % lista.length;
      if (e.key === "ArrowLeft") n = (i - 1 + lista.length) % lista.length;
      if (e.key === "Home") n = 0; if (e.key === "End") n = lista.length - 1;
      if (n !== null) { e.preventDefault(); activar(n, true); }
    });
  }

  function mediaGaleria(g, grande) {
    if (g.img) return `<img src="${g.img}" alt="${g.alt}" ${grande ? "" : 'loading="lazy"'} width="820" height="760">`;
    return placaSVG(g.svg, `Ilustración vectorial de una placa Tappeame para ${g.nombre.toLowerCase()}`);
  }

  function pintarGaleria() {
    const grid = $("#galeria-grid");
    grid.innerHTML = GALERIA.map((g, i) => `<article class="tarjeta reveal">
      <div class="media">${mediaGaleria(g)}</div>
      <div class="cuerpo"><h3>${g.nombre}</h3><p>${g.desc}</p><p class="beneficio-txt"><strong>Beneficio:</strong> ${g.beneficio}</p>
      <p class="leyenda">${g.fuente}</p>
      <button type="button" class="btn btn-sec btn-chico" data-gal="${i}" aria-haspopup="dialog" style="margin-top:auto">Ver diseño<span class="visualmente-oculto"> para ${g.nombre.toLowerCase()}</span></button></div></article>`).join("");
  }

  function pintarProceso() {
    $("#linea").innerHTML = PROCESO.map((p, i) => `<li class="reveal"><span class="num" aria-hidden="true">${i + 1}</span><div class="cuerpo"><span class="tiempo">Paso ${i + 1} · ${p[2]}</span><h3>${p[0]}</h3><p>${p[1]}</p></div></li>`).join("");
  }

  function pintarSegmentos() {
    $("#segmentos").innerHTML = SEGMENTOS.map(s => `<article class="segmento reveal"><h3><svg width="22" height="22" aria-hidden="true" style="color:var(--signal-ink)"><use href="#${s[0]}"/></svg>${s[1]}</h3><p>${s[2]}</p><div class="meta"><span class="etiqueta">${s[3]}</span><span class="etiqueta">${s[4]}</span></div></article>`).join("");
  }

  function pintarFAQ() {
    $("#faq-lista").innerHTML = FAQ.map(f => `<details><summary>${f[0]}<span class="mas" aria-hidden="true"><svg width="14" height="14"><path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></summary><div class="respuesta"><p>${f[1]}</p></div></details>`).join("");
  }

  /* ---------- D. WHATSAPP ---------- */
  function enlaceWA(msg) {
    const n = (CONFIG.whatsapp || "").replace(/\D/g, "");
    const texto = encodeURIComponent(msg || CONFIG.mensajeWA);
    // Si no hay número configurado, WhatsApp abre la conversación para elegir destinatario.
    return n ? `https://wa.me/${n}?text=${texto}` : `https://wa.me/?text=${texto}`;
  }
  function iniciarWA() {
    const url = enlaceWA();
    $$(`[data-wa]`).forEach(a => {
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    });
    if ((CONFIG.whatsapp || "").replace(/\D/g, "")) $("#txt-wa").textContent = "+" + CONFIG.whatsapp.replace(/\D/g, "");
    if (CONFIG.correo) $("#txt-correo").innerHTML = `<a href="mailto:${CONFIG.correo}" style="color:#C9DAF8">${CONFIG.correo}</a>`;
  }

  /* ---------- E. DIÁLOGOS ACCESIBLES ---------- */
  let ultimoFoco = null;
  function abrirDialogo(id, origen) {
    const d = document.getElementById(id); if (!d) return;
    ultimoFoco = origen || document.activeElement;
    if (typeof d.showModal === "function") { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
    if (id === "dlg-accesibilidad") chequearAccesibilidad();
    const c = $(".cerrar", d); if (c) c.focus();
  }
  function cerrarDialogo(d) {
    if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
  }
  $$("dialog").forEach(d => {
    d.addEventListener("click", e => {
      if (e.target === d) cerrarDialogo(d);                 // clic en el fondo
      const cc = e.target.closest("[data-cerrar]");
      if (cc) { if (cc.tagName === "A") ultimoFoco = null; cerrarDialogo(d); }
    });
    d.addEventListener("close", () => { if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus(); });
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-abrir]"); if (!b) return;
    e.preventDefault(); abrirDialogo(b.dataset.abrir, b);
  });
  // Abrir políticas desde la URL (#privacidad, #terminos, #cookies, #reembolsos, #consentimiento, #aviso-academico)
  const MAPA_HASH = { "#seguridad": "dlg-seguridad", "#privacidad": "dlg-privacidad", "#terminos": "dlg-terminos", "#cookies": "dlg-cookies", "#reembolsos": "dlg-reembolsos", "#consentimiento": "dlg-consentimiento", "#aviso-academico": "dlg-aviso" };
  function revisarHash() { const id = MAPA_HASH[location.hash]; if (id) abrirDialogo(id); }

  /* ---------- F. GALERÍA MODAL ---------- */
  let galIdx = 0;
  function mostrarGal(i) {
    galIdx = (i + GALERIA.length) % GALERIA.length; const g = GALERIA[galIdx];
    $("#gal-media").innerHTML = mediaGaleria(g, true);
    $("#gal-titulo").textContent = g.nombre; $("#gal-desc").textContent = g.desc;
    $("#gal-beneficio").innerHTML = "<strong>Beneficio:</strong> " + g.beneficio; $("#gal-fuente").textContent = g.fuente;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-gal]"); if (!b) return;
    mostrarGal(+b.dataset.gal); abrirDialogo("dlg-galeria", b);
  });
  $("#gal-prev").addEventListener("click", () => mostrarGal(galIdx - 1));
  $("#gal-next").addEventListener("click", () => mostrarGal(galIdx + 1));
  $("#dlg-galeria").addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); mostrarGal(galIdx - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); mostrarGal(galIdx + 1); }
  });

  /* ---------- G. NAVEGACIÓN Y MENÚ MÓVIL ---------- */
  function iniciarNavegacion() {
    const btn = $("#btn-menu"), nav = $("#nav-principal");
    function alternar(abrir) {
      const a = abrir ?? !nav.classList.contains("abierto");
      nav.classList.toggle("abierto", a); btn.setAttribute("aria-expanded", a);
      $("#txt-menu").textContent = a ? "Cerrar menú" : "Abrir menú";
      $("#ico-menu use").setAttribute("href", a ? "#i-cerrar" : "#i-menu");
      if (a) { const p = $("a", nav); if (p) setTimeout(() => p.focus(), 60); }
    }
    btn.addEventListener("click", () => alternar());
    nav.addEventListener("click", e => { if (e.target.closest("a") && nav.classList.contains("abierto")) alternar(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("abierto")) { alternar(false); btn.focus(); } });
    window.addEventListener("resize", () => { if (window.innerWidth > 1240 && nav.classList.contains("abierto")) alternar(false); });

    // (la opción activa del menú la marca paginas.js)
    // Sombra de cabecera y botón volver arriba
    const cab = $("#cabecera"), arriba = $("#arriba");
    const alScroll = () => { const y = window.scrollY; cab.classList.toggle("con-sombra", y > 10); arriba.classList.toggle("visible", y > 700); };
    window.addEventListener("scroll", alScroll, { passive: true }); alScroll();
    arriba.addEventListener("click", () => { window.scrollTo({ top: 0, behavior: reducido ? "auto" : "smooth" }); $("#contenido").focus({ preventScroll: true }); });
  }

  /* Altura del aviso fijo, para posicionar la cabecera */
  function medirAviso() { document.documentElement.style.setProperty("--notice-h", $("#aviso").offsetHeight + "px"); }
  const aviso = $("#aviso");
  if (almacen.get("tappeame_aviso_cerrado") === "1") aviso.classList.add("cerrado");
  $("#aviso-cerrar").addEventListener("click", () => { aviso.classList.add("cerrado"); almacen.set("tappeame_aviso_cerrado", "1"); medirAviso(); });
  $("#aviso-toggle").addEventListener("click", function () {
    const av = $("#aviso"), exp = av.classList.toggle("expandido");
    this.setAttribute("aria-expanded", exp); this.textContent = exp ? "Ocultar" : "Leer completo";
    $(".texto-corto", av).hidden = exp; medirAviso();
  });

  /* ---------- H. APARICIÓN AL HACER SCROLL ---------- */
  function iniciarReveal() {
    const items = $$(".reveal, .reveal-img, .barras");
    if (reducido || !("IntersectionObserver" in window)) { items.forEach(el => el.classList.add("visible")); return; }
    const obs = new IntersectionObserver(ents => ents.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("visible"); obs.unobserve(en.target); }
    }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el, i) => { el.style.transitionDelay = (el.classList.contains("reveal") ? (i % 4) * 70 : 0) + "ms"; obs.observe(el); });
  }

  /* ---------- I. SIMULADOR ---------- */
  function iniciarSimulador() {
    const inp = $("#cantidad");
    function calc() {
      let q = Math.round(+inp.value); if (!q || q < 1) q = 1; if (q > 50) q = 50;
      const total = q * CONFIG.precioReferencial;
      $("#sim-total").textContent = soles(total);
      return q;
    }
    inp.addEventListener("input", calc);
    inp.addEventListener("change", () => { inp.value = calc(); });
    $("#menos").addEventListener("click", () => { inp.value = Math.max(1, calc() - 1); calc(); });
    $("#mas").addEventListener("click", () => { inp.value = Math.min(50, calc() + 1); calc(); });
    calc();
  }

  /* ---------- J. FORMULARIO CON VALIDACIÓN ACCESIBLE ---------- */
  function iniciarFormulario() {
    const f = $("#formulario"), res = $("#resumen-errores"), conf = $("#confirmacion");
    const consulta = $("#f-consulta");
    consulta.addEventListener("input", () => { $("#contador").textContent = consulta.value.length; });
    const reglas = {
      "f-nombre": v => v.trim().length < 2 ? "Escribe tu nombre (al menos 2 letras)." : "",
      "f-tipo": v => !v ? "Selecciona el tipo de negocio." : "",
      "f-wa": v => v.trim() && !/^9\d{8}$/.test(v.replace(/\s/g, "")) ? "Escribe un celular peruano de 9 dígitos que empiece con 9." : "",
      "f-correo": v => v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Escribe un correo válido, por ejemplo nombre@dominio.com." : "",
      "f-consulta": v => v.trim().length < 10 ? "Escribe tu consulta (al menos 10 caracteres)." : "",
      "f-consent": (v, el) => !el.checked ? "Marca la casilla de consentimiento para poder enviar." : ""
    };
    function validar(id) {
      const el = document.getElementById(id); const msg = reglas[id](el.value, el);
      const err = document.getElementById("e-" + id.slice(2));
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      err.querySelector("span").textContent = msg; err.classList.toggle("visible", !!msg);
      return msg;
    }
    Object.keys(reglas).forEach(id => {
      const el = document.getElementById(id);
      el.addEventListener("blur", () => { if (el.value || el.type === "checkbox") validar(id); });
      el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", () => { if (el.getAttribute("aria-invalid") === "true") validar(id); });
    });
    f.addEventListener("submit", e => {
      e.preventDefault(); conf.classList.remove("visible");
      const errores = Object.keys(reglas).map(id => [id, validar(id)]).filter(x => x[1]);
      // Al menos un medio de respuesta
      const sinMedio = !$("#f-wa").value.trim() && !$("#f-correo").value.trim();
      if (sinMedio) {
        const m = "Indica un WhatsApp o un correo para responderte.", ew = $("#e-wa");
        $("#f-wa").setAttribute("aria-invalid", "true"); ew.querySelector("span").textContent = m; ew.classList.add("visible");
        errores.push(["f-wa", m]);
      }
      if (errores.length) {
        res.innerHTML = `<strong>Revisa ${errores.length === 1 ? "1 campo" : errores.length + " campos"}:</strong><ul>${errores.map(([id, m]) => `<li><a href="#${id}">${m}</a></li>`).join("")}</ul>`;
        res.classList.add("visible"); res.focus();
        $$("a", res).forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); document.getElementById(a.getAttribute("href").slice(1)).focus(); }));
        return;
      }
      res.classList.remove("visible");
      const nombre = $("#f-nombre").value.trim().split(" ")[0];
      const resumen = `Hola, soy ${$("#f-nombre").value.trim()} (${$("#f-tipo").value}). ${consulta.value.trim()}`;
      const wa = enlaceWA(resumen);
      conf.innerHTML = `<strong><svg width="20" height="20" aria-hidden="true"><use href="#i-check"/></svg>Solicitud validada, ${nombre.replace(/[<>&"]/g, "")}.</strong>
        <p style="margin:.4rem 0 0">Como este sitio es un prototipo académico, tus datos no se enviaron a ningún servidor.${wa ? ` Puedes <a href="${wa}" target="_blank" rel="noopener noreferrer">enviar la consulta por WhatsApp</a>.` : " El canal de respuesta aún está pendiente de configuración."}</p>`;
      conf.classList.add("visible"); conf.focus();
      f.reset(); $("#contador").textContent = "0";
      $$("[aria-invalid]", f).forEach(el => el.setAttribute("aria-invalid", "false"));
      avisar("Formulario validado correctamente");
    });
  }

  /* ---------- K. COOKIES Y PREFERENCIAS ---------- */
  const CLAVE = "tappeame_consentimiento";
  function leerConsent() { try { return JSON.parse(almacen.get(CLAVE)); } catch (e) { return null; } }
  function guardarConsent(pref) {
    almacen.set(CLAVE, JSON.stringify({ necesarias: true, preferencias: !!pref, fecha: new Date().toISOString().slice(0, 10) }));
    if (!pref) almacen.del("tappeame_contraste");
    else if (document.documentElement.classList.contains("alto-contraste")) almacen.set("tappeame_contraste", "1");
    $("#banner-cookies").classList.remove("visible");
    setTimeout(() => { $("#banner-cookies").hidden = true; }, 450);
  }
  function iniciarCookies() {
    const c = leerConsent(), banner = $("#banner-cookies");
    if (!c) { banner.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => banner.classList.add("visible"))); }
    else if (c.preferencias && almacen.get("tappeame_contraste") === "1") aplicarContraste(true);
    $("#ck-aceptar").addEventListener("click", () => { guardarConsent(true); avisar("Preferencias permitidas"); });
    $("#ck-rechazar").addEventListener("click", () => { guardarConsent(false); avisar("Solo se usará lo necesario"); });
    const abrirPref = b => { const cc = leerConsent(); $("#pref-preferencias").checked = !!(cc && cc.preferencias); abrirDialogo("dlg-pref", b); };
    $("#ck-config").addEventListener("click", e => abrirPref(e.currentTarget));
    $("#abrir-pref").addEventListener("click", e => abrirPref(e.currentTarget));
    $("#pref-guardar").addEventListener("click", () => { guardarConsent($("#pref-preferencias").checked); cerrarDialogo($("#dlg-pref")); avisar("Preferencias guardadas"); });
  }

  /* ---------- L. ALTO CONTRASTE ---------- */
  function aplicarContraste(on) {
    document.documentElement.classList.toggle("alto-contraste", on);
    $("#btn-contraste").setAttribute("aria-pressed", on);
  }
  $("#btn-contraste").addEventListener("click", () => {
    const on = !document.documentElement.classList.contains("alto-contraste"); aplicarContraste(on);
    const c = leerConsent();
    if (c && c.preferencias) on ? almacen.set("tappeame_contraste", "1") : almacen.del("tappeame_contraste");
    avisar(on ? "Alto contraste activado" : "Alto contraste desactivado");
  });

  /* ---------- M. COMPROBADOR DE ACCESIBILIDAD ---------- */
  function chequearAccesibilidad() {
    const imgs = $$("img"), sinAlt = imgs.filter(i => !i.hasAttribute("alt") || !i.alt.trim());
    const campos = $$("#formulario input, #formulario select, #formulario textarea");
    const sinEtq = campos.filter(c => !c.id || !$(`label[for="${c.id}"]`));
    const botones = $$("button, a[href]").filter(b => !(b.textContent.trim() || b.getAttribute("aria-label")));
    const h1 = $$("h1").length;
    const items = [
      [sinAlt.length === 0, `Imágenes con texto alternativo: ${imgs.length - sinAlt.length} de ${imgs.length}`],
      [sinEtq.length === 0, `Campos del formulario con etiqueta: ${campos.length - sinEtq.length} de ${campos.length}`],
      [botones.length === 0, `Botones y enlaces con nombre accesible: ${botones.length === 0 ? "todos" : "faltan " + botones.length}`],
      [h1 === 1, `Encabezado principal único (h1): ${h1}`],
      [!!$(".saltar"), "Enlace para saltar al contenido presente"],
      [document.documentElement.lang === "es-PE", "Idioma de la página declarado: es-PE"]
    ];
    $("#chequeo").innerHTML = items.map(([ok, t]) => `<li><span class="${ok ? "ok" : "no"}">${ok ? "Correcto:" : "Revisar:"}</span> ${t}</li>`).join("");
  }

  /* ---------- Microinteracciones visuais ---------- */
  document.addEventListener("pointerdown", e => {
    const el = e.target.closest(".btn, .legal-card, .logo-red-social");
    if (!el || reducido) return;
    const r = el.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const wave = document.createElement("span"); wave.className = "ripple"; wave.style.width = wave.style.height = size + "px";
    wave.style.left = (e.clientX - r.left - size / 2) + "px"; wave.style.top = (e.clientY - r.top - size / 2) + "px";
    el.appendChild(wave); setTimeout(() => wave.remove(), 650);
  });

  /* ---------- Transición suave entre secciones ---------- */
  function enfocarSeccion(hash) {
    if (!hash || !hash.startsWith("#")) return;
    const destino = $(hash); if (!destino || destino.tagName === "DIALOG") return;
    const overlay = $("#transicion-pagina");
    if (overlay && !reducido) { overlay.classList.add("activa"); setTimeout(() => overlay.classList.remove("activa"), 230); }
    destino.classList.remove("enfocada"); void destino.offsetWidth; destino.classList.add("enfocada");
    setTimeout(() => destino.classList.remove("enfocada"), 900);
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href^='#']");
    if (a && a.hash && $(a.hash)) setTimeout(() => enfocarSeccion(a.hash), reducido ? 0 : 80);
  });


  /* ---------- Asistente IA local basado en el informe empresarial ---------- */
  function responderAsistente(q){
    const t=q.toLowerCase();
    const respuestas=[
      [/producto|vende|placa|nfc|qr/,"TapReview vende una placa física de mostrador de acrílico con base de madera, chip NFC NTAG213 configurado y código QR. Ambos llevan al enlace oficial del negocio: Google Maps, reseñas, WhatsApp, Instagram, menú o catálogo."],
      [/precio|cuesta|valor|s\/|soles/,"El precio propuesto es S/ 99 por placa, con IGV incluido. El costo variable estimado es S/ 45.50 por unidad y el margen de contribución aproximado es S/ 38.40."],
      [/costo|gasto|inversi[oó]n/,"La inversión inicial proyectada es S/ 6,000. Incluye activos tangibles, activos intangibles y capital de trabajo. Los gastos fijos del primer año se estiman en S/ 1,420 mensuales."],
      [/punto de equilibrio|equilibrio/,"El punto de equilibrio proyectado es de aproximadamente 37 placas por mes. Desde la placa 38 se genera utilidad operativa positiva bajo los supuestos del informe."],
      [/van|tir|beneficio|rentabilidad|financier/,"La proyección del informe presenta un VAN de S/ 16,561.73, una TIR de 87.64 %, una relación beneficio/costo de 1.08 y recuperación aproximada de 1.18 años. Son resultados proyectados, sujetos a ventas y costos reales."],
      [/misi[oó]n|visi[oó]n|objetivo/,"La misión es facilitar que los negocios de Juliaca y Puno conecten a sus clientes con sus canales digitales mediante placas NFC y QR. El objetivo general es comercializar placas configuradas para mejorar ese acceso."],
      [/proceso|funciona|configur/,"El proceso es: recibir el enlace oficial, verificarlo, generar el QR, programar el chip NFC, personalizar la placa, probar NFC y QR en varios teléfonos, y entregar o instalar el producto."],
      [/foda|fortaleza|debilidad|oportunidad|amenaza/,"El FODA identifica como fortaleza la solución sencilla y local; como debilidad la dependencia inicial de proveedores y tercerización; como oportunidad el crecimiento de la presencia digital de negocios; y como amenaza la competencia y variación de costos."],
      [/ods|desarrollo sostenible|sostenible/,"TapReview se relaciona con los ODS 8, 9, 12 y 17: actividad económica local, innovación tecnológica sencilla, uso prolongado de una placa durable y alianzas con proveedores y negocios."],
      [/seguridad|pol[ií]tica/,"La política de seguridad indica que no se solicitan DNI, contraseñas ni datos bancarios; se verifica el enlace antes de programarlo; se prueban NFC y QR; y se recomienda operar con HTTPS, contraseñas seguras y accesos restringidos."],
      [/acreditaci[oó]n|sineace/,"La Facultad de Ingeniería Económica de la UNA Puno se presenta con acreditación nacional asociada a SINEACE. La acreditación internacional se mantiene fuera de esta versión porque está en trámite."],
      [/universidad|profesor|docente|estudiante|nombre/,"El proyecto corresponde a la Universidad Nacional del Altiplano, Facultad de Ingeniería Económica, curso de Informática Empresarial. Estudiante: Jossep Sleyther Accarapi Quispe. Docente: Escobar Mamani, Fortunato."],
      [/hola|buenas|ayuda|qué puedes|que puedes/,"Puedo explicar el producto, precio, costos, inversión, proceso, FODA, misión, seguridad, ODS, VAN, TIR y la información institucional del proyecto. ¿Qué deseas conocer?"]
    ];
    const hallada=respuestas.find(([re])=>re.test(t));
    return hallada?hallada[1]:"No encuentro esa pregunta de forma específica en el informe. Puedes preguntarme por el producto, precio, costos, inversión, punto de equilibrio, VAN, TIR, proceso, FODA, seguridad, ODS o acreditación SINEACE.";
  }
  function iniciarAsistente(){
    const panel=$("#asistente"), abrir=$("#abrir-asistente"), cerrar=$("#cerrar-asistente"), form=$("#form-asistente"), entrada=$("#entrada-asistente"), lista=$("#asistente-mensajes");
    if(!panel||!abrir||!form)return;
    const enviar=q=>{q=q.trim();if(!q)return;const u=document.createElement("p");u.className="asistente-msg usuario";u.textContent=q;lista.appendChild(u);const b=document.createElement("p");b.className="asistente-msg bot";b.textContent=responderAsistente(q);lista.appendChild(b);lista.scrollTop=lista.scrollHeight;};
    abrir.addEventListener("click",()=>{panel.hidden=false;abrir.hidden=true;entrada.focus();});
    cerrar.addEventListener("click",()=>{panel.hidden=true;abrir.hidden=false;});
    form.addEventListener("submit",e=>{e.preventDefault();enviar(entrada.value);entrada.value="";});
    $$("[data-pregunta]").forEach(b=>b.addEventListener("click",()=>enviar(b.dataset.pregunta)));
  }

  /* ---------- N. INICIO ---------- */
  pintarDisenos(); pintarGaleria(); pintarProceso(); pintarSegmentos(); pintarFAQ();
  iniciarWA(); iniciarNavegacion(); iniciarReveal(); iniciarSimulador(); iniciarFormulario(); iniciarCookies(); iniciarAsistente();
  medirAviso(); window.addEventListener("resize", medirAviso);
  $("#anio").textContent = new Date().getFullYear();
  revisarHash(); window.addEventListener("hashchange", revisarHash);
})();
