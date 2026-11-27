const $ = id => document.getElementById(id);
const cop = n => "$" + Math.round(n).toLocaleString("es-CO");
const WHATSAPP = "573000000000"; // <-- cambia por tu número con indicativo
let favs = JSON.parse(localStorage.getItem("af_favs") || "[]");
let soloFavs = false;

// ---------- Filtros ----------
const maxP = Math.max(...CARROS.map(c => c.precio));
$("fPrecio").min = 0; $("fPrecio").max = maxP; $("fPrecio").step = 1000000; $("fPrecio").value = maxP;
[...new Set(CARROS.map(c => c.marca))].sort().forEach(m => $("fMarca").add(new Option(m, m)));
[...new Set(CARROS.map(c => c.tipo))].sort().forEach(t => $("fTipo").add(new Option(t, t)));

function filtrar() {
  const q = $("fBuscar").value.toLowerCase().trim();
  let r = CARROS.filter(c =>
    (`${c.marca} ${c.modelo}`.toLowerCase().includes(q)) &&
    (!$("fMarca").value || c.marca === $("fMarca").value) &&
    (!$("fTipo").value || c.tipo === $("fTipo").value) &&
    (!$("fEstado").value || c.estado === $("fEstado").value) &&
    c.precio <= +$("fPrecio").value &&
    (!soloFavs || favs.includes(c.id)));
  const o = $("fOrden").value;
  if (o === "precioAsc") r.sort((a, b) => a.precio - b.precio);
  if (o === "precioDesc") r.sort((a, b) => b.precio - a.precio);
  if (o === "anioDesc") r.sort((a, b) => b.anio - a.anio);
  if (o === "kmAsc") r.sort((a, b) => a.km - b.km);
  render(r);
}

function render(lista) {
  $("lblPrecio").textContent = cop($("fPrecio").value);
  $("resultados").textContent = `${lista.length} vehículo(s) encontrado(s)` + (soloFavs ? " (solo favoritos)" : "");
  $("vacio").classList.toggle("d-none", lista.length > 0);
  $("grid").innerHTML = lista.map(c => `
    <div class="col-sm-6 col-lg-4 col-xl-3">
      <div class="card car-card h-100 position-relative" data-id="${c.id}">
        <div class="car-img" style="background:${c.color}"><i class="bi bi-car-front-fill"></i></div>
        <button class="fav-btn" data-fav="${c.id}" aria-label="Favorito"><i class="bi ${favs.includes(c.id) ? "bi-heart-fill" : "bi-heart"}"></i></button>
        <div class="card-body">
          <span class="badge ${c.estado === "Nuevo" ? "bg-success" : "bg-secondary"} mb-2">${c.estado}</span>
          <h5 class="card-title mb-0">${c.marca} ${c.modelo}</h5>
          <small class="text-muted">${c.anio} · ${c.km.toLocaleString("es-CO")} km · ${c.transmision}</small>
          <div class="price mt-2">${cop(c.precio)}</div>
        </div>
      </div>
    </div>`).join("");
}

["fBuscar", "fMarca", "fTipo", "fEstado", "fOrden", "fPrecio"].forEach(id => $(id).addEventListener("input", filtrar));
$("btnLimpiar").onclick = () => {
  ["fBuscar", "fMarca", "fTipo", "fEstado", "fOrden"].forEach(id => $(id).value = "");
  $("fPrecio").value = maxP; soloFavs = false; $("btnFavs").classList.remove("active"); filtrar();
};

// ---------- Favoritos y detalle ----------
function actualizarFavs() { $("favCount").textContent = favs.length; localStorage.setItem("af_favs", JSON.stringify(favs)); }
$("btnFavs").onclick = () => { soloFavs = !soloFavs; $("btnFavs").classList.toggle("active", soloFavs); location.hash = "#catalogo"; filtrar(); };

$("grid").addEventListener("click", e => {
  const fav = e.target.closest("[data-fav]");
  if (fav) {
    e.stopPropagation();
    const id = +fav.dataset.fav;
    favs = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id];
    actualizarFavs(); filtrar(); return;
  }
  const card = e.target.closest("[data-id]");
  if (card) abrirDetalle(CARROS.find(c => c.id === +card.dataset.id));
});

function abrirDetalle(c) {
  const msg = encodeURIComponent(`Hola, me interesa el ${c.marca} ${c.modelo} ${c.anio} (${cop(c.precio)}).`);
  $("modalBody").innerHTML = `
    <div class="modal-header"><h5 class="modal-title">${c.marca} ${c.modelo} ${c.anio}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
    <div class="modal-body">
      <div class="car-img mb-3" style="background:${c.color};border-radius:.375rem"><i class="bi bi-car-front-fill"></i></div>
      <p>${c.desc}</p>
      <div class="row text-center g-2 mb-3">
        ${[["Año", c.anio], ["Km", c.km.toLocaleString("es-CO")], ["Tipo", c.tipo], ["Combustible", c.combustible], ["Transmisión", c.transmision], ["Estado", c.estado]]
          .map(([k, v]) => `<div class="col-4"><div class="border rounded p-2"><small class="text-muted">${k}</small><br><strong>${v}</strong></div></div>`).join("")}
      </div>
      <div class="price fs-3">${cop(c.precio)}</div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-outline-secondary" id="btnCalc">Simular crédito</button>
      <a class="btn btn-success" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${msg}"><i class="bi bi-whatsapp"></i> Me interesa</a>
    </div>`;
  const modal = bootstrap.Modal.getOrCreateInstance($("modalCarro")); modal.show();
  $("btnCalc").onclick = () => { $("cPrecio").value = c.precio; calcular(); modal.hide(); location.hash = "#financiacion"; };
}

// ---------- Calculadora ----------
function calcular() {
  const precio = +$("cPrecio").value || 0, ini = +$("cInicial").value, n = +$("cPlazo").value, i = (+$("cTasa").value || 0) / 100;
  const fin = precio * (1 - ini / 100);
  const cuota = i === 0 ? fin / n : fin * i / (1 - Math.pow(1 + i, -n));
  $("lblInicial").textContent = ini + "% (" + cop(precio * ini / 100) + ")";
  $("lblPlazo").textContent = n + " meses";
  $("rCuota").textContent = cop(cuota); $("rFinanciar").textContent = cop(fin); $("rTotal").textContent = cop(cuota * n + precio * ini / 100);
}
["cPrecio", "cInicial", "cPlazo", "cTasa"].forEach(id => $(id).addEventListener("input", calcular));

// ---------- Contacto ----------
$("formContacto").addEventListener("submit", e => {
  e.preventDefault();
  if (!e.target.checkValidity()) { e.target.classList.add("was-validated"); return; }
  const t = encodeURIComponent(`Hola, soy ${$("cNombre").value} (${$("cTel").value}). ${$("cMsg").value}`);
  window.open(`https://wa.me/${WHATSAPP}?text=${t}`, "_blank");
});

// ---------- Tema oscuro ----------
document.documentElement.setAttribute("data-bs-theme", localStorage.getItem("af_tema") || "light");
$("btnTema").onclick = () => {
  const n = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-bs-theme", n); localStorage.setItem("af_tema", n);
};

// ---------- Inicio ----------
$("anio").textContent = new Date().getFullYear();
$("contadorHero").textContent = `${CARROS.length} carros disponibles.`;
actualizarFavs(); calcular(); filtrar();
