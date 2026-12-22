/* =====================================================================
   TAPPEAME E.I.R.L. — Tienda con carrito (versión de demostración)
   · Catálogo con modelo/color, cantidad y enlace que abrirá la placa.
   · Carrito lateral con + / −, quitar y total.
   · Datos del cliente con validación y código de pedido TPM-AAMMDD-NNNN.
   · Todo se guarda en este navegador (localStorage); no usa servidor.
   ===================================================================== */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const soles = n => "S/ " + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PRECIO = (typeof CONFIG !== "undefined" && CONFIG.precioReferencial) || 99;
  const MAX = 50;

  const PRODUCTOS = [
    { id: "negro",  modelo: "Acrílico negro",  clase: "neg", desc: "Acrílico negro brillante con base de madera. Elegante para restaurantes, hoteles y barberías." },
    { id: "blanco", modelo: "Acrílico blanco", clase: "bla", desc: "Acrílico blanco limpio con base de madera. Ideal para clínicas, tiendas y cafeterías." },
    { id: "bambu",  modelo: "Bambú natural",   clase: "bam", desc: "Placa de bambú natural, cálida y ecológica. Perfecta para negocios con estilo rústico." }
  ];
  const ENLACES = ["Reseñas Google", "Google Maps", "WhatsApp", "Instagram", "Menú digital", "Catálogo"];
  const ESTADOS = {
    PENDIENTE: ["Pendiente de revisión", "Recibimos tu pedido. El equipo lo revisará y te contactará para coordinar."],
    APROBADO: ["Aprobado", "Tu pedido fue aprobado. Coordinaremos el pago y el diseño contigo."],
    VENDIDO: ["En preparación", "Estamos configurando y probando tus placas."],
    ENTREGADO: ["Entregado", "Tus placas fueron entregadas y probadas. ¡Gracias por tu compra!"],
    RECHAZADO: ["No aprobado", "Tu pedido no pudo atenderse. Te contactaremos para explicarte el motivo."]
  };

  /* ---------- almacenamiento seguro ---------- */
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  let carrito = leer("tappeame_carrito", []);            // [{id, enlace, cantidad}]
  const producto = id => PRODUCTOS.find(p => p.id === id);
  const totalPlacas = () => carrito.reduce((s, i) => s + i.cantidad, 0);
  const totalSoles = () => carrito.reduce((s, i) => s + i.cantidad * PRECIO, 0);

  /* ---------- dibujo de una placa (solo CSS) ---------- */
  const placa = (clase, chica) => `<div class="cr-placa cr-${clase}${chica ? " cr-placa-chica" : ""}" aria-hidden="true">
      <span class="cr-marca">Tappeame</span><span class="cr-nfc"><svg width="22" height="22"><use href="#i-nfc"/></svg></span>
      <span class="cr-qr"><svg width="20" height="20"><use href="#i-qr"/></svg></span><span class="cr-base"></span></div>`;

  /* ---------- catálogo ---------- */
  function pintarCatalogo() {
    const cont = $("#cr-catalogo"); if (!cont) return;
    cont.innerHTML = PRODUCTOS.map(p => `
      <article class="cr-producto" data-id="${p.id}">
        <div class="cr-vitrina">${placa(p.clase)}</div>
        <div class="cr-cuerpo">
          <h3>${esc(p.modelo)}</h3>
          <p>${esc(p.desc)}</p>
          <p class="cr-precio">${soles(PRECIO)} <small>por placa</small></p>
          <label class="cr-etq" for="cr-enl-${p.id}">¿Qué abrirá la placa?</label>
          <select id="cr-enl-${p.id}" class="cr-select">${ENLACES.map(e => `<option>${e}</option>`).join("")}</select>
          <div class="cr-fila">
            <div class="campo-numero cr-cant">
              <button type="button" data-paso="-1" aria-label="Una placa menos de ${esc(p.modelo)}">−</button>
              <input type="number" min="1" max="${MAX}" value="1" inputmode="numeric" aria-label="Cantidad de ${esc(p.modelo)}">
              <button type="button" data-paso="1" aria-label="Una placa más de ${esc(p.modelo)}">+</button>
            </div>
            <button type="button" class="btn cr-agregar"><svg width="18" height="18" aria-hidden="true"><use href="#i-carrito"/></svg>Agregar</button>
          </div>
        </div>
      </article>`).join("");
    $$(".cr-producto", cont).forEach(card => {
      const inp = $(".cr-cant input", card);
      $(".cr-cant", card).addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        inp.value = Math.max(1, Math.min(MAX, (parseInt(inp.value, 10) || 1) + +b.dataset.paso));
      });
      inp.addEventListener("change", () => { inp.value = Math.max(1, Math.min(MAX, parseInt(inp.value, 10) || 1)); });
      $(".cr-agregar", card).addEventListener("click", () => {
        agregar(card.dataset.id, $("select", card).value, Math.max(1, Math.min(MAX, parseInt(inp.value, 10) || 1)));
        inp.value = 1;
      });
    });
  }

  function agregar(id, enlace, cant) {
    const ex = carrito.find(i => i.id === id && i.enlace === enlace);
    if (ex) ex.cantidad = Math.min(MAX, ex.cantidad + cant); else carrito.push({ id, enlace, cantidad: cant });
    cambio();
    aviso(`${cant} × ${producto(id).modelo} (${enlace}) agregado al carrito`);
    const b = $("#btn-carrito"); if (b) { b.classList.remove("cr-salta"); void b.offsetWidth; b.classList.add("cr-salta"); }
  }
  function cambiarCantidad(idx, paso) {
    const it = carrito[idx]; if (!it) return;
    it.cantidad += paso;
    if (it.cantidad < 1) carrito.splice(idx, 1); else it.cantidad = Math.min(MAX, it.cantidad);
    cambio();
  }
  function quitar(idx) { carrito.splice(idx, 1); cambio(); }
  function vaciar() { carrito = []; cambio(); }
  function cambio() { guardar("tappeame_carrito", carrito); pintarCarrito(); }

  /* ---------- carrito (panel lateral y resumen de la página) ---------- */
  function filasCarrito() {
    return carrito.map((i, idx) => {
      const p = producto(i.id);
      return `<li class="cr-item">
        ${placa(p.clase, true)}
        <div class="cr-item-info"><strong>${esc(p.modelo)}</strong><span>Abre: ${esc(i.enlace)}</span><span>${soles(PRECIO)} c/u</span></div>
        <div class="cr-item-der">
          <div class="cr-mini" role="group" aria-label="Cantidad de ${esc(p.modelo)}">
            <button type="button" data-accion="menos" data-idx="${idx}" aria-label="Una menos">−</button>
            <span aria-live="polite">${i.cantidad}</span>
            <button type="button" data-accion="mas" data-idx="${idx}" aria-label="Una más">+</button>
          </div>
          <strong class="cr-sub">${soles(i.cantidad * PRECIO)}</strong>
          <button type="button" class="cr-quitar" data-accion="quitar" data-idx="${idx}">Quitar</button>
        </div></li>`;
    }).join("");
  }
  function totales() {
    const t = totalSoles(), base = t / 1.18;
    return `<dl class="cr-totales"><div><dt>Placas</dt><dd>${totalPlacas()}</dd></div>
      <div><dt>Valor de venta</dt><dd>${soles(base)}</dd></div><div><dt>IGV (18 %)</dt><dd>${soles(t - base)}</dd></div>
      <div class="cr-total"><dt>Total</dt><dd>${soles(t)}</dd></div></dl>`;
  }
  function pintarCarrito() {
    const n = totalPlacas(), vacio = !carrito.length;
    const badge = $("#cr-contador"); if (badge) { badge.textContent = n; badge.hidden = !n; }
    const vacioHtml = `<div class="cr-vacio"><svg width="46" height="46" aria-hidden="true"><use href="#i-carrito"/></svg><p>Tu carrito está vacío.</p></div>`;
    const panel = $("#cr-panel-lista");
    if (panel) panel.innerHTML = vacio ? vacioHtml : `<ul class="cr-lista">${filasCarrito()}</ul>${totales()}`;
    const pie = $("#cr-panel-pie"); if (pie) pie.hidden = vacio;
    const res = $("#cr-resumen");
    if (res) res.innerHTML = vacio ? vacioHtml.replace("Tu carrito está vacío.", "Tu carrito está vacío. Agrega placas del catálogo.")
      : `<ul class="cr-lista">${filasCarrito()}</ul>${totales()}<button type="button" class="cr-vaciar" id="cr-vaciar">Vaciar carrito</button>`;
    const enviar = $("#tp-enviar"); if (enviar) enviar.disabled = vacio;
    const v = $("#cr-vaciar"); if (v) v.addEventListener("click", () => { if (confirm("¿Vaciar el carrito?")) vaciar(); });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-accion][data-idx]"); if (!b) return;
    const idx = +b.dataset.idx;
    if (b.dataset.accion === "mas") cambiarCantidad(idx, 1);
    else if (b.dataset.accion === "menos") cambiarCantidad(idx, -1);
    else if (b.dataset.accion === "quitar") quitar(idx);
  });

  /* panel lateral */
  function abrirPanel(abrir) {
    const p = $("#cr-panel"), f = $("#cr-fondo"); if (!p) return;
    p.classList.toggle("abierto", abrir); f.classList.toggle("abierto", abrir);
    if (abrir) { const t = $("#cr-toast"); if (t) t.classList.remove("visible"); }
    p.setAttribute("aria-hidden", !abrir); $("#btn-carrito").setAttribute("aria-expanded", abrir);
    document.body.classList.toggle("cr-bloqueo", abrir);
    if (abrir) setTimeout(() => $("#cr-cerrar").focus(), 60); else $("#btn-carrito").focus({ preventScroll: true });
  }

  /* mensajito flotante */
  let tAviso;
  function aviso(txt) {
    const t = $("#cr-toast"); if (!t) return;
    t.innerHTML = `<svg width="18" height="18" aria-hidden="true"><use href="#i-check"/></svg><span>${esc(txt)}</span>
      <button type="button" class="cr-toast-btn">Ver carrito</button>`;
    t.classList.add("visible"); clearTimeout(tAviso); tAviso = setTimeout(() => t.classList.remove("visible"), 3200);
    $(".cr-toast-btn", t).addEventListener("click", () => { t.classList.remove("visible"); abrirPanel(true); });
  }

  /* ---------- validación de datos ---------- */
  function rucValido(r) {
    if (!/^(10|15|16|17|20)\d{9}$/.test(r)) return false;
    const pz = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]; let s = 0;
    for (let i = 0; i < 10; i++) s += +r[i] * pz[i];
    let dv = 11 - (s % 11); if (dv === 10) dv = 0; if (dv === 11) dv = 1;
    return dv === +r[10];
  }
  const REGLAS = {
    "p-nombre": v => v.trim().length < 3 ? "Escribe tu nombre o razón social (mínimo 3 caracteres)." : "",
    "p-tipo": v => !v ? "Selecciona el tipo de negocio." : "",
    "p-doc": v => {
      const t = $("#p-tipodoc").value, d = v.replace(/\D/g, "");
      if (t === "DNI") return /^\d{8}$/.test(d) ? "" : "El DNI debe tener 8 dígitos.";
      return rucValido(d) ? "" : "El RUC no es válido: 11 dígitos que empiezan con 10, 15, 16, 17 o 20.";
    },
    "p-cel": v => /^9\d{8}$/.test(v.replace(/\D/g, "")) ? "" : "Escribe un celular de 9 dígitos que empiece con 9.",
    "p-correo": v => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) ? "" : "Escribe un correo válido, por ejemplo nombre@correo.com.",
    "p-consent": (v, el) => el.checked ? "" : "Debes aceptar la política de privacidad para confirmar el pedido."
  };
  function marcar(id, msg) {
    const el = $("#" + id), err = $("#ep-" + id.slice(2)); if (!el || !err) return;
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    err.querySelector("span").textContent = msg; err.classList.toggle("visible", !!msg);
  }
  const validar = id => { const el = $("#" + id), m = REGLAS[id](el.value, el); marcar(id, m); return m; };

  /* ---------- confirmar pedido ---------- */
  function nuevoCodigo() {
    const d = new Date(), pref = "TPM-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-";
    const n = leer("tappeame_pedidos", []).filter(p => p.codigo.startsWith(pref)).length + 1;
    return pref + String(n).padStart(4, "0");
  }
  const fechaHora = d => d.toLocaleDateString("es-PE") + " " + d.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });

  function confirmar(ev) {
    ev.preventDefault();
    const caja = $("#tp-errores");
    const errs = Object.keys(REGLAS).map(id => [id, validar(id)]).filter(x => x[1]);
    if (!carrito.length) errs.unshift(["cr-catalogo", "Agrega al menos una placa al carrito."]);
    if (errs.length) {
      caja.innerHTML = `<p><strong>Revisa ${errs.length === 1 ? "este dato" : "estos " + errs.length + " datos"}:</strong></p><ul>${errs.map(([id, m]) => `<li><a href="#${id}" data-foco="${id}">${esc(m)}</a></li>`).join("")}</ul>`;
      caja.classList.add("visible"); caja.focus(); return;
    }
    caja.classList.remove("visible");
    const ahora = new Date();
    const pedido = {
      codigo: nuevoCodigo(), fecha: fechaHora(ahora), estado: "PENDIENTE",
      cliente: $("#p-nombre").value.trim(), segmento: $("#p-tipo").value, ciudad: $("#p-ciudad").value,
      tipo_doc: $("#p-tipodoc").value, num_doc: $("#p-doc").value.replace(/\D/g, ""),
      telefono: $("#p-cel").value.replace(/\D/g, ""), correo: $("#p-correo").value.trim(), observaciones: $("#p-obs").value.trim(),
      items: carrito.map(i => ({ modelo: producto(i.id).modelo, enlace: i.enlace, cantidad: i.cantidad, subtotal: i.cantidad * PRECIO })),
      total: totalSoles()
    };
    const todos = leer("tappeame_pedidos", []); todos.push(pedido); guardar("tappeame_pedidos", todos);

    const lineasWA = pedido.items.map(i => `• ${i.modelo} × ${i.cantidad} (abre ${i.enlace}): ${soles(i.subtotal)}`).join("\n");
    const msgWA = `Hola, soy ${pedido.cliente}. Hice el pedido ${pedido.codigo} en la web de Tappeame:\n${lineasWA}\nTotal: ${soles(pedido.total)}\nCiudad: ${pedido.ciudad}`;
    const num = (typeof CONFIG !== "undefined" && CONFIG.whatsapp || "").replace(/\D/g, "");
    const urlWA = (num ? `https://wa.me/${num}` : "https://wa.me/") + "?text=" + encodeURIComponent(msgWA);

    $("#tp-ok").innerHTML = `
      <div class="tp-ok-cabeza"><svg width="28" height="28" aria-hidden="true"><use href="#i-check"/></svg><h3>¡Pedido registrado!</h3></div>
      <p>Tu código de pedido es:</p>
      <p class="tp-codigo">${esc(pedido.codigo)}</p>
      <table class="tp-tabla"><thead><tr><th>Placa</th><th>Abre</th><th>Cant.</th><th>Subtotal</th></tr></thead>
        <tbody>${pedido.items.map(i => `<tr><td>${esc(i.modelo)}</td><td>${esc(i.enlace)}</td><td>${i.cantidad}</td><td>${soles(i.subtotal)}</td></tr>`).join("")}</tbody></table>
      <dl class="tp-datos"><div><dt>Fecha y hora</dt><dd>${esc(pedido.fecha)}</dd></div><div><dt>Total</dt><dd>${soles(pedido.total)}</dd></div>
        <div><dt>Estado</dt><dd><span class="tp-estado tp-PENDIENTE">PENDIENTE</span></dd></div></dl>
      <p class="nota">Guarda este código: con él y tu ${esc(pedido.tipo_doc)} puedes consultar tu pedido más abajo, en “Consulta tu pedido”.</p>
      <div class="tp-acciones">
        <a class="btn btn-wa btn-chico" href="${urlWA}" target="_blank" rel="noopener noreferrer"><svg width="18" height="18" aria-hidden="true"><use href="#i-wa"/></svg>Enviar por WhatsApp</a>
        <button type="button" class="btn btn-sec btn-chico" id="tp-copiar">Copiar código</button>
        <button type="button" class="btn btn-sec btn-chico" id="tp-otro">Seguir comprando</button></div>`;
    $("#tp-form").hidden = true; $("#tp-ok").hidden = false; $("#tp-ok").focus();
    $("#s-codigo").value = pedido.codigo; $("#s-doc").value = pedido.num_doc;
    $("#tp-copiar").addEventListener("click", function () {
      const b = this;
      if (navigator.clipboard) navigator.clipboard.writeText(pedido.codigo).then(() => { b.textContent = "Código copiado"; }, () => {});
    });
    $("#tp-otro").addEventListener("click", () => {
      $("#tp-form").reset(); $("#p-contador").textContent = "0";
      $("#tp-ok").hidden = true; $("#tp-form").hidden = false;
      const c = $("#cr-catalogo"); if (c) c.scrollIntoView({ block: "start" });
    });
    vaciar();
  }

  /* ---------- consulta del pedido ---------- */
  function consultar(ev) {
    ev.preventDefault();
    const out = $("#s-resultado"), cod = $("#s-codigo").value.trim().toUpperCase(), doc = $("#s-doc").value.replace(/\D/g, "");
    if (!/^TPM-/.test(cod) || doc.length < 8) { out.innerHTML = `<p class="tp-aviso tp-aviso-error" role="alert">Escribe el código (TPM-…) y tu DNI o RUC.</p>`; return; }
    const r = leer("tappeame_pedidos", []).find(p => p.codigo === cod && p.num_doc === doc);
    if (!r) { out.innerHTML = `<p class="tp-aviso tp-aviso-error" role="alert">No encontramos un pedido con ese código y documento.</p>`; return; }
    const [titulo, texto] = ESTADOS[r.estado] || [r.estado, ""];
    const pasos = ["PENDIENTE", "APROBADO", "VENDIDO", "ENTREGADO"];
    out.innerHTML = `
      <div class="tp-seg">
        <p class="tp-seg-cab">Hola, ${esc(r.cliente)}. Pedido <strong>${esc(r.codigo)}</strong></p>
        <p><span class="tp-estado tp-${esc(r.estado)}">${esc(titulo)}</span> ${esc(texto)}</p>
        <ol class="tp-linea">${r.estado === "RECHAZADO" ? `<li class="hecho"><strong>Recibido</strong><span>${esc(r.fecha)}</span></li><li class="rechazo actual"><strong>No aprobado</strong><span>—</span></li>`
          : pasos.map((p, i) => `<li class="${i <= pasos.indexOf(r.estado) ? "hecho" : ""}${p === r.estado ? " actual" : ""}"><strong>${esc(ESTADOS[p][0])}</strong><span>${i === 0 ? esc(r.fecha) : (i <= pasos.indexOf(r.estado) ? "Listo" : "—")}</span></li>`).join("")}</ol>
        <table class="tp-tabla"><thead><tr><th>Placa</th><th>Abre</th><th>Cant.</th><th>Subtotal</th></tr></thead>
          <tbody>${r.items.map(i => `<tr><td>${esc(i.modelo)}</td><td>${esc(i.enlace)}</td><td>${i.cantidad}</td><td>${soles(i.subtotal)}</td></tr>`).join("")}</tbody></table>
        <dl class="tp-datos"><div><dt>Total</dt><dd>${soles(r.total)}</dd></div><div><dt>Ciudad</dt><dd>${esc(r.ciudad)}</dd></div></dl>
      </div>`;
  }

  /* ---------- inicio ---------- */
  function iniciar() {
    pintarCatalogo(); pintarCarrito();
    const btn = $("#btn-carrito");
    if (btn) btn.addEventListener("click", () => abrirPanel(!$("#cr-panel").classList.contains("abierto")));
    $("#cr-cerrar").addEventListener("click", () => abrirPanel(false));
    $("#cr-fondo").addEventListener("click", () => abrirPanel(false));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#cr-panel").classList.contains("abierto")) abrirPanel(false); });
    $("#cr-ir-pagar").addEventListener("click", () => {
      abrirPanel(false);
      if (window.TappeamePaginas) window.TappeamePaginas.ir("#tp-form"); else location.hash = "#tp-form";
      setTimeout(() => { const f = $("#p-nombre"); if (f) f.focus({ preventScroll: true }); }, 120);
    });
    $("#cr-seguir").addEventListener("click", () => {
      abrirPanel(false);
      if (window.TappeamePaginas) window.TappeamePaginas.ir("#pedir"); else location.hash = "#pedir";
    });
    // al salir de un campo solo se valida si ya tiene algo escrito (así el botón no "salta" al hacer clic)
    Object.keys(REGLAS).forEach(id => {
      const el = $("#" + id);
      if (el.type === "checkbox") el.addEventListener("change", () => validar(id));
      else {
        el.addEventListener("blur", () => { if (el.value.trim()) validar(id); });
        el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") validar(id); });
      }
    });
    $("#p-tipodoc").addEventListener("change", () => {
      const ruc = $("#p-tipodoc").value === "RUC"; $("#p-doc").maxLength = ruc ? 11 : 8;
      $("#a-doc").textContent = ruc ? "11 dígitos (empieza con 10, 15, 16, 17 o 20)." : "8 dígitos.";
      if ($("#p-doc").value) validar("p-doc");
    });
    $("#p-obs").addEventListener("input", () => { $("#p-contador").textContent = $("#p-obs").value.length; });
    $("#tp-errores").addEventListener("click", e => {
      const a = e.target.closest("[data-foco]"); if (!a) return;
      e.preventDefault(); e.stopPropagation(); const el = $("#" + a.dataset.foco); if (el) { el.scrollIntoView({ block: "center" }); if (el.focus) el.focus(); }
    }, true);
    $("#tp-form").addEventListener("submit", confirmar);
    $("#form-seguimiento").addEventListener("submit", consultar);
    // la cantidad elegida en el simulador de Precios pasa al catálogo
    const sim = $("#cantidad");
    $$('a[href="#pedir"]').forEach(a => a.addEventListener("click", () => {
      const n = sim ? parseInt(sim.value, 10) : 0; const primero = $("#cr-catalogo .cr-cant input");
      if (n > 1 && primero) primero.value = Math.min(MAX, n);
    }));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
