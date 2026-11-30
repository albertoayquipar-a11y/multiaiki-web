/* ===========================================================
   MULTIAIKI — catálogo: categorías, buscador, filtros y ficha

   La lista de productos no se escribe aquí: se pide con
   traerProductos() (ver js/productos.js). Este archivo solo la
   dibuja y la filtra.
   =========================================================== */

(function () {
  "use strict";

  var productos = [];
  var familias  = window.FAMILIAS || [];
  var filtro    = "todas";
  var texto     = "";
  var ultimoFoco = null;

  var $ = function (id) { return document.getElementById(id); };

  var rejaCat   = $("reja-categorias");
  var rejaProd  = $("reja-productos");
  var cajaFiltros = $("filtros");
  var conteo    = $("conteo");
  var vacio     = $("vacio");
  var ventana   = $("ventana-producto");
  var ficha     = $("ficha");
  var limpiar   = $("limpiar-busqueda");

  var buscadores = ["buscar-barra", "buscar-movil", "buscar-catalogo"]
    .map($).filter(Boolean);

  arrancar();

  async function arrancar() {
    productos = await window.traerProductos();
    dibujarCategorias();
    dibujarFiltros();
    dibujar();
    conectarBuscadores();
    conectarVentana();
  }

  /* ---------- Categorías (las tres tarjetas grandes) ---------- */
  function dibujarCategorias() {
    if (!rejaCat) return;
    rejaCat.innerHTML = "";

    familias.forEach(function (f) {
      var cuantos = productos.filter(function (p) { return p.familia === f.id; }).length;

      var b = document.createElement("button");
      b.className = "tarjeta-categoria";
      b.innerHTML =
        '<span class="foto">' +
          '<img src="fotos/' + f.id + '.jpg" alt="">' +
          '<span class="falta">Falta la foto <code>fotos/' + f.id + '.jpg</code></span>' +
        '</span>' +
        '<span class="cuerpo">' +
          '<strong>' + f.nombre + '</strong>' +
          '<small>' + f.descripcion + '</small>' +
          '<span class="cuantos">' + cuantos + ' materiales</span>' +
        '</span>';

      b.addEventListener("click", function () {
        filtro = f.id;
        texto = "";
        buscadores.forEach(function (i) { i.value = ""; });
        dibujarFiltros();
        dibujar();
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth", block: "start" });
      });

      rejaCat.appendChild(b);
    });

    window.WEB.marcarFotos(rejaCat);
  }

  /* ---------- Botones de filtro ---------- */
  function dibujarFiltros() {
    if (!cajaFiltros) return;
    cajaFiltros.innerHTML = "";

    var lista = [{ id: "todas", nombre: "Todas" }].concat(familias);
    lista.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "filtro" + (filtro === f.id ? " activo" : "");
      b.textContent = f.nombre;
      b.setAttribute("aria-pressed", filtro === f.id ? "true" : "false");
      b.addEventListener("click", function () {
        filtro = f.id;
        dibujarFiltros();
        dibujar();
      });
      cajaFiltros.appendChild(b);
    });
  }

  /* ---------- Buscador (los tres cuadros escriben lo mismo) ---------- */
  function conectarBuscadores() {
    buscadores.forEach(function (input) {
      input.addEventListener("input", function () {
        texto = input.value;
        buscadores.forEach(function (otro) {
          if (otro !== input) otro.value = texto;
        });
        if (limpiar) limpiar.hidden = texto === "";
        dibujar();

        // Si escribe desde la barra de arriba, lo llevamos al catálogo.
        if (input.id !== "buscar-catalogo" && texto.length > 1) {
          var cat = document.getElementById("catalogo");
          var arriba = cat.getBoundingClientRect().top;
          if (arriba > window.innerHeight * 0.6) {
            cat.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });
    });

    if (limpiar) {
      limpiar.addEventListener("click", function () {
        texto = "";
        buscadores.forEach(function (i) { i.value = ""; });
        limpiar.hidden = true;
        dibujar();
        $("buscar-catalogo").focus();
      });
    }
  }

  // Busca en todo lo que el cliente podría escribir: nombre, código,
  // familia, color, características y para qué sirve.
  function coincide(p, palabras) {
    var paja = [
      p.nombre, p.codigo, p.descripcion,
      nombreFamilia(p.familia),
      (p.colores || []).join(" "),
      (p.caracteristicas || []).join(" "),
      (p.aplicaciones || []).join(" "),
      p.medidas
    ].join(" ");
    var limpio = sinTildes(paja);
    return palabras.every(function (w) { return limpio.indexOf(w) !== -1; });
  }

  function sinTildes(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function nombreFamilia(id) {
    var f = familias.find(function (x) { return x.id === id; });
    return f ? f.nombre : id;
  }

  /* ---------- Dibujar la lista ---------- */
  function dibujar() {
    var palabras = sinTildes(texto).split(/\s+/).filter(Boolean);

    var lista = productos.filter(function (p) {
      if (filtro !== "todas" && p.familia !== filtro) return false;
      if (palabras.length && !coincide(p, palabras)) return false;
      return true;
    });

    lista.sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0); });

    rejaProd.innerHTML = "";
    lista.forEach(function (p) { rejaProd.appendChild(tarjeta(p)); });

    vacio.hidden = lista.length !== 0;
    conteo.textContent = lista.length === 0
      ? ""
      : lista.length + (lista.length === 1 ? " material" : " materiales") +
        (filtro === "todas" ? "" : " en " + nombreFamilia(filtro)) +
        (palabras.length ? ' para "' + texto.trim() + '"' : "");

    window.WEB.marcarFotos(rejaProd);
  }

  function tarjeta(p) {
    var art = document.createElement("article");
    art.className = "tarjeta-producto";
    art.innerHTML =
      '<figure class="foto">' +
        '<img src="' + p.foto + '" alt="' + p.nombre + '">' +
        '<figcaption class="falta">Falta la foto <code>' + p.foto + '</code></figcaption>' +
        (p.destacado ? '<span class="sello">Destacado</span>' : '') +
      '</figure>' +
      '<div class="cuerpo">' +
        '<p class="familia">' + nombreFamilia(p.familia) + ' · ' + p.codigo + '</p>' +
        '<h3>' + p.nombre + '</h3>' +
        '<p class="resumen">' + p.descripcion + '</p>' +
        '<div class="acciones">' +
          '<button class="boton boton-linea" data-ver>Ver detalles</button>' +
          '<button class="boton boton-rojo" data-consultar>Consultar</button>' +
        '</div>' +
      '</div>';

    art.querySelector("[data-ver]").addEventListener("click", function () { abrirFicha(p); });
    art.querySelector("[data-consultar]").addEventListener("click", function () {
      window.CONTACTO.abrir(p);
    });
    return art;
  }

  /* ---------- Ficha en ventana (no se cambia de página) ---------- */
  function abrirFicha(p) {
    ultimoFoco = document.activeElement;

    ficha.innerHTML =
      '<div class="ficha-reja">' +
        '<figure class="foto ficha-foto">' +
          '<img src="' + p.foto + '" alt="' + p.nombre + '">' +
          '<figcaption class="falta">Falta la foto <code>' + p.foto + '</code></figcaption>' +
        '</figure>' +
        '<div>' +
          '<p class="etiqueta">' + nombreFamilia(p.familia) + ' · ' + p.codigo + '</p>' +
          '<h2 id="ficha-nombre">' + p.nombre + '</h2>' +
          '<p class="resumen">' + p.descripcion + '</p>' +
          bloque("Características", (p.caracteristicas || []).join(" · ")) +
          bloque("Colores", (p.colores || []).join(", ")) +
          bloque("Medidas", p.medidas) +
          bloque("Se usa para", (p.aplicaciones || []).join(", ")) +
          '<p class="demo">Datos de demostración: confirma medidas y colores antes de publicar.</p>' +
          '<div class="botones">' +
            '<button class="boton boton-rojo boton-grande" id="ficha-consultar">Consultar este material</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById("ficha-consultar").addEventListener("click", function () {
      cerrarFicha();
      window.CONTACTO.abrir(p);
    });

    window.WEB.marcarFotos(ficha);
    ventana.hidden = false;
    document.body.classList.add("sin-scroll");
    ventana.querySelector(".ventana-cerrar").focus();
  }

  function bloque(titulo, valor) {
    if (!valor) return "";
    return '<div class="dato"><span>' + titulo + '</span><p>' + valor + '</p></div>';
  }

  function cerrarFicha() {
    ventana.hidden = true;
    document.body.classList.remove("sin-scroll");
    if (ultimoFoco) ultimoFoco.focus();
  }

  function conectarVentana() {
    ventana.querySelectorAll("[data-cerrar]").forEach(function (b) {
      b.addEventListener("click", cerrarFicha);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ventana.hidden) cerrarFicha();
    });
  }
})();
