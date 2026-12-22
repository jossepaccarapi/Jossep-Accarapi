/* =====================================================================
   TAPPEAME E.I.R.L. — Acceso de gerencia y Dashboard (mismos datos del Excel)
   · Entrada con contraseña (se compara su huella SHA-256; la contraseña
     no está escrita en el código).
   · Pestañas: Resumen, Finanzas, Inventario, Cobranzas, Pedidos web, Alertas.
   · Filtros como las segmentaciones del Excel: mes, modelo, canal y ciudad.
   · "Pedidos web" muestra los pedidos hechos en la tienda de este navegador
     y permite cambiar su estado (el cliente lo ve en "Consulta tu pedido").
   NOTA: es un bloqueo de demostración. Para proteger datos reales se usa
   el acceso con usuario de la base central (admin.html + Supabase).
   ===================================================================== */
(function () {
  "use strict";
  const D = window.TAPPEAME_DATOS;
  if (!D) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const soles = (n, d = 0) => "S/ " + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = n => (isFinite(n) ? (n * 100).toFixed(1) : "0.0") + " %";
  const num = n => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 1 });
  const P = D.parametros;
  const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];
  const COL = { cian: "#00E5FF", violeta: "#8B5CF6", magenta: "#FF2DAA", verde: "#00F096", naranja: "#FF8C42", azul: "#3D8BFF", gris: "#8A94B8" };
  const PALETA = [COL.cian, COL.violeta, COL.magenta, COL.verde, COL.naranja, COL.azul];

  /* ---------- contraseña ---------- */
  const HUELLA_INICIAL = "3d0c95f80671c1365d1362e450d432bbc124bfd7b97e2b90b233d344470fbeec"; // contraseña inicial: Tappeame2026
  const almacen = {
    get: (k, s) => { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: (k, v, s) => { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* */ } },
    del: (k, s) => { try { (s ? sessionStorage : localStorage).removeItem(k); } catch (e) { /* */ } }
  };
  const huellaActual = () => almacen.get("tappeame_gerencia_huella") || HUELLA_INICIAL;

  function sha256js(msg) {            // respaldo si el navegador no ofrece crypto.subtle
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const bytes = new TextEncoder().encode(msg), l = bytes.length;
    const n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
    let h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h = h.map((x, i) => (x + [a, b, c, d, e, f, g, hh][i]) >>> 0);
    }
    return h.map(x => x.toString(16).padStart(8, "0")).join("");
  }
  async function huella(txt) {
    try {
      if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) { /* usa el respaldo */ }
    return sha256js(txt);
  }

  /* ---------- datos ---------- */
  const filas = (cols, arr) => arr.map(r => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
  const VENTAS = filas(D.ventasCols, D.ventas).map(v => {
    v.total = v.cantidad * v.precio; v.costo = v.cantidad * v.costoUnit; v.margen = v.total - v.costo;
    v.cobrado = Math.min(v.total, (+v.adelanto || 0) + (+v.pagoSaldo || 0)); v.saldo = v.total - v.cobrado;
    v.mes = +v.fecha.slice(5, 7);
    v.estado = v.saldo <= 0 ? "Pagado" : (v.cobrado > 0 ? "Parcial" : "Pendiente");
    v.diasEntrega = v.fechaEntrega ? Math.round((new Date(v.fechaEntrega) - new Date(v.fecha)) / 864e5) : null;
    return v;
  });
  const COMPRAS = filas(D.comprasCols, D.compras).map(c => { c.total = c.cantidad * c.costoUnit + (+c.envio || 0); c.mes = +c.fecha.slice(5, 7); return c; });
  const GASTOS = filas(D.gastosCols, D.gastos).map(g => { g.mes = +g.fecha.slice(5, 7); return g; });
  const MODELOS = [...new Set(VENTAS.map(v => v.modelo).concat(COMPRAS.map(c => c.modelo)))];
  const CANALES = [...new Set(VENTAS.map(v => v.canal))];
  const CIUDADES = [...new Set(VENTAS.map(v => v.ciudad))];
  const CORTE = new Date(P.corte);

  const filtro = { mes: "", modelo: "", canal: "", ciudad: "" };
  const ventasF = () => VENTAS.filter(v => (!filtro.mes || v.mes === +filtro.mes) && (!filtro.modelo || v.modelo === filtro.modelo) &&
    (!filtro.canal || v.canal === filtro.canal) && (!filtro.ciudad || v.ciudad === filtro.ciudad));
  const gastosF = () => GASTOS.filter(g => !filtro.mes || g.mes === +filtro.mes);
  const suma = (arr, f) => arr.reduce((s, x) => s + (typeof f === "function" ? f(x) : x[f]), 0);
  const agrupar = (arr, clave, valor) => { const m = new Map(); arr.forEach(x => m.set(x[clave], (m.get(x[clave]) || 0) + (typeof valor === "function" ? valor(x) : x[valor]))); return [...m.entries()]; };

  /* ---------- gráficos SVG (sin librerías) ---------- */
  function barras(datos, { alto = 240, ancho = 640, color = COL.cian, formato = soles, linea = null, colorLinea = COL.magenta } = {}) {
    const W = ancho, H = alto, mi = 54, md = 14, ar = 16, ab = 30;
    const maxV = Math.max(1, ...datos.map(d => d[1]), ...(linea ? linea.map(Math.abs) : [0]));
    const minV = Math.min(0, ...(linea || [0]));
    const y = v => ar + (H - ar - ab) * (1 - (v - minV) / (maxV - minV));
    const bw = (W - mi - md) / datos.length;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="gd-svg" role="img">`;
    for (let i = 0; i <= 4; i++) {
      const v = minV + (maxV - minV) * i / 4, yy = y(v);
      s += `<line x1="${mi}" x2="${W - md}" y1="${yy}" y2="${yy}" class="gd-rejilla"/><text x="${mi - 6}" y="${yy + 4}" class="gd-eje" text-anchor="end">${esc(formato(v).replace("S/ ", ""))}</text>`;
    }
    datos.forEach((d, i) => {
      const x = mi + i * bw + bw * .18, w = bw * .64, y0 = y(0), y1 = y(d[1]);
      s += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${w}" height="${Math.abs(y0 - y1) || .5}" rx="4" fill="${color}" class="gd-barra"><title>${esc(d[0])}: ${esc(formato(d[1]))}</title></rect>`;
      s += `<text x="${x + w / 2}" y="${H - 10}" class="gd-eje" text-anchor="middle">${esc(d[0])}</text>`;
    });
    if (linea) {
      const pts = linea.map((v, i) => `${mi + i * bw + bw / 2},${y(v)}`).join(" ");
      s += `<polyline points="${pts}" fill="none" stroke="${colorLinea}" stroke-width="3" class="gd-linea"/>`;
      linea.forEach((v, i) => { s += `<circle cx="${mi + i * bw + bw / 2}" cy="${y(v)}" r="4" fill="${colorLinea}"><title>${esc(datos[i][0])}: ${esc(formato(v))}</title></circle>`; });
    }
    return s + "</svg>";
  }
  function lineaArea(datos, { alto = 220, ancho = 640, color = COL.verde, formato = soles } = {}) {
    const W = ancho, H = alto, mi = 58, md = 14, ar = 16, ab = 30;
    const vals = datos.map(d => d[1]), maxV = Math.max(1, ...vals), minV = Math.min(0, ...vals);
    const x = i => mi + (W - mi - md) * (datos.length > 1 ? i / (datos.length - 1) : .5), y = v => ar + (H - ar - ab) * (1 - (v - minV) / (maxV - minV));
    let s = `<svg viewBox="0 0 ${W} ${H}" class="gd-svg" role="img"><defs><linearGradient id="gd-deg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
    for (let i = 0; i <= 4; i++) { const v = minV + (maxV - minV) * i / 4; s += `<line x1="${mi}" x2="${W - md}" y1="${y(v)}" y2="${y(v)}" class="gd-rejilla"/><text x="${mi - 6}" y="${y(v) + 4}" class="gd-eje" text-anchor="end">${esc(formato(v).replace("S/ ", ""))}</text>`; }
    const pts = datos.map((d, i) => `${x(i)},${y(d[1])}`).join(" ");
    s += `<polygon points="${x(0)},${y(minV)} ${pts} ${x(datos.length - 1)},${y(minV)}" fill="url(#gd-deg)"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3" class="gd-linea"/>`;
    datos.forEach((d, i) => { s += `<circle cx="${x(i)}" cy="${y(d[1])}" r="4" fill="${color}"><title>${esc(d[0])}: ${esc(formato(d[1]))}</title></circle><text x="${x(i)}" y="${H - 10}" class="gd-eje" text-anchor="middle">${esc(d[0])}</text>`; });
    return s + "</svg>";
  }
  function dona(datos, { formato = soles } = {}) {
    const total = suma(datos, d => d[1]) || 1, R = 70, r = 44, cx = 90, cy = 90;
    let a0 = -Math.PI / 2, s = `<div class="gd-dona"><svg viewBox="0 0 180 180" class="gd-svg-dona" role="img">`;
    datos.forEach((d, i) => {
      const a1 = a0 + 2 * Math.PI * d[1] / total, grande = a1 - a0 > Math.PI ? 1 : 0;
      const p = (rad, a) => `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`;
      const path = datos.length === 1 ? `M${cx - R},${cy}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0M${cx - r},${cy}a${r},${r} 0 1,1 ${2 * r},0a${r},${r} 0 1,1 ${-2 * r},0`
        : `M${p(R, a0)}A${R},${R} 0 ${grande} 1 ${p(R, a1)}L${p(r, a1)}A${r},${r} 0 ${grande} 0 ${p(r, a0)}Z`;
      s += `<path d="${path}" fill="${PALETA[i % PALETA.length]}" fill-rule="evenodd" class="gd-sector"><title>${esc(d[0])}: ${esc(formato(d[1]))}</title></path>`;
      a0 = a1;
    });
    s += `<text x="90" y="86" text-anchor="middle" class="gd-dona-total">${esc(formato(total))}</text><text x="90" y="104" text-anchor="middle" class="gd-eje">total</text></svg><ul class="gd-leyenda">`;
    datos.forEach((d, i) => { s += `<li><span style="background:${PALETA[i % PALETA.length]}"></span>${esc(d[0])}<strong>${pct(d[1] / total)}</strong></li>`; });
    return s + "</ul></div>";
  }
  function barrasH(datos, { formato = soles, color = COL.violeta } = {}) {
    const max = Math.max(1, ...datos.map(d => d[1]));
    return `<ul class="gd-barrash">${datos.map((d, i) => `<li><span class="gd-bh-etq">${esc(d[0])}</span><span class="gd-bh-pista"><span class="gd-bh-barra" style="width:${(d[1] / max * 100).toFixed(1)}%;background:${Array.isArray(color) ? color[i % color.length] : color}"></span></span><strong>${esc(formato(d[1]))}</strong></li>`).join("")}</ul>`;
  }
  const kpi = (etq, valor, sub, color, icono) => `<article class="gd-kpi" style="--acento:${color}"><span class="gd-kpi-etq">${icono || ""}${esc(etq)}</span><strong class="gd-kpi-valor">${valor}</strong><span class="gd-kpi-sub">${sub || ""}</span></article>`;
  const tarjeta = (titulo, cuerpo, clase = "") => `<section class="gd-tarjeta ${clase}"><h3>${esc(titulo)}</h3>${cuerpo}</section>`;
  const insignia = (txt, tipo) => `<span class="gd-ins gd-ins-${tipo}">${esc(txt)}</span>`;

  /* ---------- pestañas ---------- */
  function resumen() {
    const v = ventasF(), g = gastosF();
    const venta = suma(v, "total"), placas = suma(v, "cantidad"), margen = suma(v, "margen"), gastos = suma(g, "importe");
    const util = margen - gastos, cobrado = suma(v, "cobrado"), saldo = suma(v, "saldo");
    const clientes = new Set(v.map(x => x.idCliente)).size, sat = v.filter(x => x.satisfaccion > 0);
    const satProm = sat.length ? suma(sat, "satisfaccion") / sat.length : 0;
    const meses = new Set(v.map(x => x.mes)).size || 1, pe = P.gf / (P.precio - P.cv);
    const aTiempo = v.filter(x => x.diasEntrega !== null), okT = aTiempo.filter(x => x.diasEntrega <= P.diasEntrega).length;
    const porMes = MESES.map((m, i) => [m, suma(v.filter(x => x.mes === i + 1), "total")]);
    const utilMes = MESES.map((m, i) => suma(v.filter(x => x.mes === i + 1), "margen") - suma(GASTOS.filter(x => x.mes === i + 1 && (!filtro.mes || x.mes === +filtro.mes)), "importe"));
    const top = agrupar(v, "cliente", "total").sort((a, b) => b[1] - a[1]).slice(0, 6);
    return `<div class="gd-kpis">
      ${kpi("Ventas", soles(venta), `${v.length} pedidos · ticket ${soles(v.length ? venta / v.length : 0)}`, COL.cian)}
      ${kpi("Placas vendidas", num(placas), `${num(placas / meses)} por mes · meta ${P.meta}`, COL.violeta)}
      ${kpi("Margen de contribución", soles(margen), pct(venta ? margen / venta : 0) + " de las ventas", COL.verde)}
      ${kpi("Utilidad operativa", soles(util), "margen − gastos " + soles(gastos), util >= 0 ? COL.verde : COL.magenta)}
      ${kpi("Cobrado", soles(cobrado), pct(venta ? cobrado / venta : 0) + " de lo vendido", COL.azul)}
      ${kpi("Por cobrar", soles(saldo), v.filter(x => x.saldo > 0).length + " ventas con saldo", saldo > 0 ? COL.naranja : COL.verde)}
      ${kpi("Clientes", num(clientes), v.filter(x => x.clienteNuevo === "Sí").length + " nuevos", COL.cian)}
      ${kpi("Satisfacción", satProm.toFixed(2) + " / 5", "entregas a tiempo " + pct(aTiempo.length ? okT / aTiempo.length : 0), satProm >= P.satisMin ? COL.verde : COL.naranja)}
    </div>
    <div class="gd-rejilla2">
      ${tarjeta("Ventas por mes (barras) y utilidad operativa (línea)", barras(porMes, { linea: utilMes, ancho: 1150, alto: 300 }), "gd-ancha")}
      ${tarjeta("Ventas por modelo", dona(agrupar(v, "modelo", "total")))}
      ${tarjeta("Ventas por canal", barrasH(agrupar(v, "canal", "total").sort((a, b) => b[1] - a[1]), { color: PALETA }))}
      ${tarjeta("Placas por segmento", barrasH(agrupar(v, "segmento", "cantidad").sort((a, b) => b[1] - a[1]), { formato: n => num(n) + " pl.", color: COL.cian }))}
      ${tarjeta("Ventas por ciudad", dona(agrupar(v, "ciudad", "total")))}
      ${tarjeta("Mejores clientes", barrasH(top, { color: COL.magenta }))}
      ${tarjeta("Punto de equilibrio", `<p class="gd-grande">${num(pe)} <small>placas/mes</small></p>
         <p class="gd-nota">Gastos fijos ${soles(P.gf)} ÷ margen por placa ${soles(P.precio - P.cv)} (precio ${soles(P.precio)} − costo variable ${soles(P.cv)}).</p>
         <div class="gd-medidor"><span style="width:${Math.min(100, placas / meses / P.meta * 100).toFixed(0)}%"></span><i style="left:${(pe / P.meta * 100).toFixed(0)}%" title="Equilibrio"></i></div>
         <p class="gd-nota">Promedio actual: <strong>${num(placas / meses)}</strong> placas/mes · meta ${P.meta}.</p>`)}
    </div>`;
  }

  function finanzas() {
    const v = ventasF();
    const filasM = MESES.map((m, i) => {
      if (filtro.mes && +filtro.mes !== i + 1) return null;
      const vm = v.filter(x => x.mes === i + 1), venta = suma(vm, "total"), cv = suma(vm, "costo"), gastos = suma(GASTOS.filter(x => x.mes === i + 1), "importe");
      return { m, venta, cv, margen: venta - cv, gastos, util: venta - cv - gastos, placas: suma(vm, "cantidad") };
    }).filter(Boolean);
    const tot = k => suma(filasM, k);
    // caja: aporte − inversión + cobros − compras de reposición − gastos
    let caja = P.aporte - P.inversion;
    const cajaMes = MESES.map((m, i) => {
      const mes = i + 1;
      const cobros = suma(VENTAS.filter(x => x.mes === mes), "adelanto") + suma(VENTAS.filter(x => x.fechaPago && +x.fechaPago.slice(5, 7) === mes), x => +x.pagoSaldo || 0);
      const compras = suma(COMPRAS.filter(c => c.mes === mes && c.tipo !== "Inversión inicial"), "total");
      caja += cobros - compras - suma(GASTOS.filter(x => x.mes === mes), "importe");
      return [m, caja];
    });
    return `<div class="gd-rejilla2">
      ${tarjeta("Estado de resultados por mes", `<div class="gd-tabla-env"><table class="gd-tabla"><thead><tr><th>Mes</th><th>Placas</th><th>Ventas</th><th>Costo variable</th><th>Margen</th><th>Gastos fijos</th><th>Utilidad</th><th>Margen %</th></tr></thead><tbody>
        ${filasM.map(f => `<tr><td>${f.m}</td><td>${f.placas}</td><td>${soles(f.venta)}</td><td>${soles(f.cv)}</td><td>${soles(f.margen)}</td><td>${soles(f.gastos)}</td><td class="${f.util < 0 ? "gd-neg" : "gd-pos"}">${soles(f.util)}</td><td>${pct(f.venta ? f.util / f.venta : 0)}</td></tr>`).join("")}
        </tbody><tfoot><tr><td>Total</td><td>${tot("placas")}</td><td>${soles(tot("venta"))}</td><td>${soles(tot("cv"))}</td><td>${soles(tot("margen"))}</td><td>${soles(tot("gastos"))}</td><td class="${tot("util") < 0 ? "gd-neg" : "gd-pos"}">${soles(tot("util"))}</td><td>${pct(tot("venta") ? tot("util") / tot("venta") : 0)}</td></tr></tfoot></table></div>`, "gd-ancha")}
      ${tarjeta("Caja acumulada (aporte − inversión + cobros − compras − gastos)", lineaArea(cajaMes, { ancho: 1150, alto: 280 }), "gd-ancha")}
      ${tarjeta("Gastos por categoría", dona(agrupar(gastosF(), "categoria", "importe")))}
      ${tarjeta("Indicadores", `<ul class="gd-lista-ind">
        <li><span>Inversión inicial</span><strong>${soles(P.inversion)}</strong></li>
        <li><span>Aporte del propietario</span><strong>${soles(P.aporte)}</strong></li>
        <li><span>Caja al cierre</span><strong>${soles(cajaMes[11][1])}</strong></li>
        <li><span>Margen operativo</span><strong>${pct(tot("venta") ? tot("util") / tot("venta") : 0)} <small>(objetivo ${pct(P.margenObj)})</small></strong></li>
        <li><span>Recuperación de la inversión</span><strong>${tot("util") > 0 ? num(P.inversion / (tot("util") / Math.max(1, filasM.length))) + " meses" : "—"}</strong></li></ul>`)}
    </div>`;
  }

  function inventario() {
    const inv = MODELOS.map(m => {
      const comp = suma(COMPRAS.filter(c => c.modelo === m), "cantidad");
      const uso = suma(VENTAS.filter(v => v.modelo === m), v => v.cantidad + (+v.repuestas || 0));
      const stock = comp - uso;
      return { m, comp, uso, stock, estado: stock < P.stockMin ? ["REPONER YA", "rojo"] : stock < 2 * P.stockMin ? ["Programar compra", "naranja"] : ["Suficiente", "verde"] };
    });
    return `<div class="gd-kpis">${inv.map((x, i) => kpi(x.m, num(x.stock) + " <small>placas</small>", insignia(x.estado[0], x.estado[1]) + ` compradas ${x.comp} · usadas ${x.uso}`, PALETA[i])).join("")}</div>
    <div class="gd-rejilla2">
      ${tarjeta("Stock disponible por modelo", barrasH(inv.map(x => [x.m, x.stock]), { formato: n => num(n) + " pl.", color: inv.map(x => x.estado[1] === "rojo" ? COL.magenta : x.estado[1] === "naranja" ? COL.naranja : COL.verde) }))}
      ${tarjeta("Compras por proveedor", barrasH(agrupar(COMPRAS, "proveedor", "total").sort((a, b) => b[1] - a[1]), { color: COL.azul }))}
      ${tarjeta("Compras registradas", `<div class="gd-tabla-env"><table class="gd-tabla"><thead><tr><th>N.º</th><th>Fecha</th><th>Proveedor</th><th>Modelo</th><th>Cant.</th><th>Total</th><th>Llegada</th><th>Tipo</th></tr></thead><tbody>
        ${COMPRAS.slice().reverse().map(c => `<tr><td>${esc(c.id)}</td><td>${esc(c.fecha)}</td><td>${esc(c.proveedor)}</td><td>${esc(c.modelo)}</td><td>${c.cantidad}</td><td>${soles(c.total)}</td><td>${esc(c.fechaLlegada)}</td><td>${esc(c.tipo)}</td></tr>`).join("")}</tbody></table></div>`, "gd-ancha")}
    </div>`;
  }

  function cobranzas() {
    const pend = ventasF().filter(v => v.saldo > 0).map(v => ({ ...v, dias: Math.round((CORTE - new Date(v.fecha)) / 864e5) })).sort((a, b) => b.dias - a.dias);
    const vencidas = pend.filter(v => v.dias > P.diasCredito);
    return `<div class="gd-kpis">
      ${kpi("Saldo por cobrar", soles(suma(pend, "saldo")), pend.length + " ventas", COL.naranja)}
      ${kpi("Vencido (+" + P.diasCredito + " días)", soles(suma(vencidas, "saldo")), vencidas.length + " ventas", COL.magenta)}
      ${kpi("Cobrado", soles(suma(ventasF(), "cobrado")), "", COL.verde)}
    </div>
    ${tarjeta("Ventas con saldo pendiente (al " + P.corte + ")", pend.length ? `<div class="gd-tabla-env"><table class="gd-tabla"><thead><tr><th>N.º</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Cobrado</th><th>Saldo</th><th>Días</th><th>Estado</th></tr></thead><tbody>
      ${pend.map(v => `<tr><td>${v.id}</td><td>${esc(v.fecha)}</td><td>${esc(v.cliente)}</td><td>${soles(v.total)}</td><td>${soles(v.cobrado)}</td><td><strong>${soles(v.saldo)}</strong></td><td>${v.dias}</td><td>${v.dias > P.diasCredito ? insignia("Vencido", "rojo") : insignia(v.estado, "naranja")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="gd-nota">No hay saldos pendientes con estos filtros.</p>`)}`;
  }

  /* pedidos de la tienda (mismo navegador) */
  const leerPedidos = () => { try { return JSON.parse(localStorage.getItem("tappeame_pedidos")) || []; } catch (e) { return []; } };
  const guardarPedidos = p => { try { localStorage.setItem("tappeame_pedidos", JSON.stringify(p)); } catch (e) { /* */ } };
  const ESTADO_PED = { PENDIENTE: ["Pendiente", "naranja"], APROBADO: ["Aprobado", "azul"], VENDIDO: ["En preparación", "violeta"], ENTREGADO: ["Entregado", "verde"], RECHAZADO: ["Rechazado", "rojo"] };
  function pedidosWeb() {
    const ped = leerPedidos().slice().reverse();
    const cuenta = k => ped.filter(p => p.estado === k).length;
    return `<div class="gd-kpis">
      ${kpi("Pedidos web", ped.length, "hechos en la tienda", COL.cian)}
      ${kpi("Pendientes", cuenta("PENDIENTE"), "por revisar", COL.naranja)}
      ${kpi("Aprobados / en preparación", cuenta("APROBADO") + cuenta("VENDIDO"), "", COL.violeta)}
      ${kpi("Entregados", cuenta("ENTREGADO"), soles(suma(ped.filter(p => p.estado !== "RECHAZADO"), "total")) + " en pedidos válidos", COL.verde)}
    </div>
    ${tarjeta("Pedidos recibidos desde la tienda", ped.length ? `<div class="gd-tabla-env"><table class="gd-tabla"><thead><tr><th>Código</th><th>Fecha</th><th>Cliente</th><th>Contacto</th><th>Placas</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
      ${ped.map(p => `<tr><td><strong>${esc(p.codigo)}</strong></td><td>${esc(p.fecha)}</td><td>${esc(p.cliente)}<br><small>${esc(p.segmento)} · ${esc(p.ciudad)} · ${esc(p.tipo_doc)} ${esc(p.num_doc)}</small></td>
        <td>${esc(p.telefono)}<br><small>${esc(p.correo)}</small></td><td>${p.items.map(i => `${esc(i.modelo)} × ${i.cantidad}<br><small>abre ${esc(i.enlace)}</small>`).join("<br>")}</td>
        <td>${soles(p.total, 2)}</td><td>${insignia(...(ESTADO_PED[p.estado] || [p.estado, "gris"]))}</td>
        <td class="gd-acciones">${[["APROBADO", "Aprobar"], ["VENDIDO", "Preparar"], ["ENTREGADO", "Entregado"], ["RECHAZADO", "Rechazar"]].filter(a => a[0] !== p.estado).map(a => `<button type="button" class="gd-btn-mini" data-ped="${esc(p.codigo)}" data-estado="${a[0]}">${a[1]}</button>`).join("")}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="gd-fila-bot"><button type="button" class="gd-btn" id="gd-csv">Descargar pedidos (CSV para Excel)</button></div>` :
      `<p class="gd-nota">Todavía no hay pedidos. Haz uno en la página <strong>Pedir</strong> (tienda con carrito) y aparecerá aquí.</p>`)}`;
  }

  function alertas() {
    const al = [];
    VENTAS.filter(v => v.saldo > 0).forEach(v => { const d = Math.round((CORTE - new Date(v.fecha)) / 864e5); if (d > P.diasCredito) al.push(["alta", "Cobranza", `Venta ${v.id} de ${v.cliente}: saldo ${soles(v.saldo)} con ${d} días.`]); });
    MODELOS.forEach(m => {
      const st = suma(COMPRAS.filter(c => c.modelo === m), "cantidad") - suma(VENTAS.filter(v => v.modelo === m), v => v.cantidad + (+v.repuestas || 0));
      if (st < P.stockMin) al.push(["alta", "Inventario", `${m}: quedan ${st} placas (mínimo ${P.stockMin}). Reponer ya.`]);
      else if (st < 2 * P.stockMin) al.push(["media", "Inventario", `${m}: quedan ${st} placas. Programar compra.`]);
    });
    VENTAS.filter(v => v.satisfaccion > 0 && v.satisfaccion < P.satisMin).forEach(v => al.push(["media", "Calidad", `Venta ${v.id} (${v.cliente}): satisfacción ${v.satisfaccion}/5.`]));
    VENTAS.filter(v => v.diasEntrega !== null && v.diasEntrega > P.diasEntrega).forEach(v => al.push(["baja", "Entrega", `Venta ${v.id} (${v.cliente}) se entregó en ${v.diasEntrega} días (máximo ${P.diasEntrega}).`]));
    VENTAS.filter(v => !v.fechaEntrega).forEach(v => al.push(["media", "Entrega", `Venta ${v.id} (${v.cliente}) aún no tiene fecha de entrega.`]));
    const pw = leerPedidos().filter(p => p.estado === "PENDIENTE").length;
    if (pw) al.push(["alta", "Pedidos web", `${pw} pedido(s) de la tienda esperan revisión.`]);
    const orden = { alta: 0, media: 1, baja: 2 }; al.sort((a, b) => orden[a[0]] - orden[b[0]]);
    const n = k => al.filter(a => a[0] === k).length;
    return `<div class="gd-kpis">${kpi("Prioridad alta", n("alta"), "", COL.magenta)}${kpi("Prioridad media", n("media"), "", COL.naranja)}${kpi("Prioridad baja", n("baja"), "", COL.cian)}</div>
      ${tarjeta("Alertas de gestión", al.length ? `<ul class="gd-alertas">${al.map(a => `<li class="gd-al-${a[0]}"><span class="gd-al-tipo">${esc(a[1])}</span>${esc(a[2])}</li>`).join("")}</ul>` : `<p class="gd-nota">Sin alertas.</p>`)}`;
  }

  const PESTANAS = [["resumen", "Resumen", resumen], ["finanzas", "Finanzas", finanzas], ["inventario", "Inventario", inventario],
    ["cobranzas", "Cobranzas", cobranzas], ["pedidos", "Pedidos web", pedidosWeb], ["alertas", "Alertas", alertas]];
  let pestana = "resumen";

  /* ---------- interfaz ---------- */
  function construir() {
    const op = (arr, todos) => `<option value="">${todos}</option>` + arr.map(x => `<option>${esc(x)}</option>`).join("");
    document.body.insertAdjacentHTML("beforeend", `
    <div class="gd-login" id="gd-login" hidden role="dialog" aria-modal="true" aria-labelledby="gd-login-tit">
      <form class="gd-login-caja" id="gd-login-form" autocomplete="off">
        <button type="button" class="gd-x" id="gd-login-cerrar" aria-label="Cerrar">×</button>
        <div class="gd-candado"><svg width="30" height="30" aria-hidden="true"><use href="#i-candado"/></svg></div>
        <h2 id="gd-login-tit">Acceso de gerencia</h2>
        <p>Ingrese la contraseña del administrador para ver el dashboard.</p>
        <label for="gd-clave">Contraseña</label>
        <div class="gd-clave-fila"><input type="password" id="gd-clave" autocomplete="current-password" required><button type="button" id="gd-ver" aria-label="Mostrar contraseña">Ver</button></div>
        <p class="gd-error" id="gd-error" role="alert"></p>
        <button type="submit" class="gd-btn gd-btn-grande">Ingresar</button>
      </form>
    </div>
    <div class="gd-panel" id="gd-panel" hidden role="region" aria-label="Dashboard gerencial">
      <header class="gd-cab">
        <div class="gd-titulo"><span class="gd-logo">TAPPEAME</span><span>Dashboard gerencial · E.I.R.L.</span></div>
        <nav class="gd-tabs" aria-label="Secciones del dashboard">${PESTANAS.map(p => `<button type="button" data-tab="${p[0]}">${p[1]}</button>`).join("")}</nav>
        <div class="gd-cab-acc"><button type="button" class="gd-btn gd-btn-sec" id="gd-cambiar">Cambiar contraseña</button>
          <button type="button" class="gd-btn gd-btn-sec" id="gd-web">Ver la web</button><button type="button" class="gd-btn" id="gd-salir">Cerrar sesión</button></div>
      </header>
      <div class="gd-filtros">
        <label>Mes <select data-f="mes">${`<option value="">Todo el año</option>` + MESES.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select></label>
        <label>Modelo <select data-f="modelo">${op(MODELOS, "Todos")}</select></label>
        <label>Canal <select data-f="canal">${op(CANALES, "Todos")}</select></label>
        <label>Ciudad <select data-f="ciudad">${op(CIUDADES, "Todas")}</select></label>
        <button type="button" class="gd-btn gd-btn-sec" id="gd-limpiar">Limpiar filtros</button>
        <span class="gd-fuente">Datos del Excel · ${VENTAS.length} ventas · ${COMPRAS.length} compras · ${GASTOS.length} gastos</span>
      </div>
      <main class="gd-cuerpo" id="gd-cuerpo"></main>
    </div>`);
  }
  function pintar() {
    $$(".gd-tabs button").forEach(b => b.setAttribute("aria-current", b.dataset.tab === pestana ? "page" : "false"));
    const cuerpo = $("#gd-cuerpo");
    cuerpo.innerHTML = PESTANAS.find(p => p[0] === pestana)[2]();
    cuerpo.classList.remove("gd-entra"); void cuerpo.offsetWidth; cuerpo.classList.add("gd-entra");
  }
  const sesionAbierta = () => almacen.get("tappeame_gerencia", true) === "1";
  function abrirPanel() {
    $("#gd-login").hidden = true; $("#gd-panel").hidden = false; document.body.classList.add("gd-bloqueo");
    pintar(); $("#gd-panel").scrollTop = 0;
  }
  function cerrarTodo() {
    $("#gd-login").hidden = true; $("#gd-panel").hidden = true; document.body.classList.remove("gd-bloqueo");
    if (location.hash === "#gerencia") history.replaceState(null, "", "#inicio");
  }
  function entrar() {
    if (sesionAbierta()) { abrirPanel(); return; }
    $("#gd-login").hidden = false; document.body.classList.add("gd-bloqueo"); $("#gd-error").textContent = ""; $("#gd-clave").value = "";
    setTimeout(() => $("#gd-clave").focus(), 50);
  }
  let fallos = 0, bloqueoHasta = 0;
  async function validar(ev) {
    ev.preventDefault();
    const err = $("#gd-error");
    if (Date.now() < bloqueoHasta) { err.textContent = `Demasiados intentos. Espere ${Math.ceil((bloqueoHasta - Date.now()) / 1000)} s.`; return; }
    const h = await huella($("#gd-clave").value);
    if (h === huellaActual()) { fallos = 0; almacen.set("tappeame_gerencia", "1", true); $("#gd-clave").value = ""; abrirPanel(); }
    else {
      fallos++; $("#gd-clave").select();
      if (fallos >= 5) { bloqueoHasta = Date.now() + 30000; fallos = 0; err.textContent = "Contraseña incorrecta. Acceso bloqueado 30 segundos."; }
      else err.textContent = `Contraseña incorrecta (${fallos} de 5 intentos).`;
      const caja = $(".gd-login-caja"); caja.classList.remove("gd-sacude"); void caja.offsetWidth; caja.classList.add("gd-sacude");
    }
  }
  async function cambiarClave() {
    const actual = prompt("Contraseña actual:"); if (actual === null) return;
    if (await huella(actual) !== huellaActual()) { alert("La contraseña actual no es correcta."); return; }
    const nueva = prompt("Nueva contraseña (mínimo 8 caracteres, con letras y números):"); if (nueva === null) return;
    if (nueva.length < 8 || !/[A-Za-z]/.test(nueva) || !/\d/.test(nueva)) { alert("La contraseña debe tener al menos 8 caracteres, letras y números."); return; }
    if (prompt("Repita la nueva contraseña:") !== nueva) { alert("Las contraseñas no coinciden."); return; }
    almacen.set("tappeame_gerencia_huella", await huella(nueva));
    alert("Contraseña cambiada en este navegador.");
  }
  function descargarCSV() {
    const ped = leerPedidos(), sep = ";";
    const filasCsv = [["Codigo", "Fecha", "Estado", "Cliente", "Segmento", "Ciudad", "Tipo_Doc", "Documento", "Telefono", "Correo", "Modelo", "Enlace", "Cantidad", "Subtotal", "Total_Pedido"]];
    ped.forEach(p => p.items.forEach(i => filasCsv.push([p.codigo, p.fecha, p.estado, p.cliente, p.segmento, p.ciudad, p.tipo_doc, p.num_doc, p.telefono, p.correo, i.modelo, i.enlace, i.cantidad, i.subtotal, p.total])));
    const csv = "﻿" + filasCsv.map(f => f.map(x => `"${String(x ?? "").replace(/"/g, '""')}"`).join(sep)).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "pedidos_web_tappeame.csv"; document.body.appendChild(a); a.click(); a.remove();
  }

  function iniciar() {
    construir();
    $("#gd-login-form").addEventListener("submit", validar);
    $("#gd-login-cerrar").addEventListener("click", cerrarTodo);
    $("#gd-ver").addEventListener("click", function () { const i = $("#gd-clave"), ver = i.type === "password"; i.type = ver ? "text" : "password"; this.textContent = ver ? "Ocultar" : "Ver"; });
    $("#gd-salir").addEventListener("click", () => { almacen.del("tappeame_gerencia", true); cerrarTodo(); });
    $("#gd-web").addEventListener("click", cerrarTodo);
    $("#gd-cambiar").addEventListener("click", cambiarClave);
    $(".gd-tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) { pestana = b.dataset.tab; pintar(); } });
    $$(".gd-filtros select").forEach(s => s.addEventListener("change", () => { filtro[s.dataset.f] = s.value; pintar(); }));
    $("#gd-limpiar").addEventListener("click", () => { Object.keys(filtro).forEach(k => filtro[k] = ""); $$(".gd-filtros select").forEach(s => s.value = ""); pintar(); });
    $("#gd-cuerpo").addEventListener("click", e => {
      const b = e.target.closest("[data-ped]");
      if (b) { const ped = leerPedidos(), p = ped.find(x => x.codigo === b.dataset.ped); if (p) { p.estado = b.dataset.estado; guardarPedidos(ped); pintar(); } }
      if (e.target.closest("#gd-csv")) descargarCSV();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#gd-login").hidden) cerrarTodo(); });
    // entradas: botón del candado, enlaces #gerencia y la dirección con #gerencia
    document.addEventListener("click", e => {
      const a = e.target.closest('[data-gerencia], a[href="#gerencia"]'); if (!a) return;
      e.preventDefault(); history.replaceState(null, "", "#gerencia"); entrar();
    });
    window.addEventListener("hashchange", () => { if (location.hash === "#gerencia") entrar(); });
    if (location.hash === "#gerencia") entrar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
