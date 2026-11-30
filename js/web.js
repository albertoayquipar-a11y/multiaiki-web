/* ===========================================================
   Multi/ATE — la página pública
   Hace tres cosas y nada más:
     1. arma los enlaces de WhatsApp, teléfono y mapa
     2. abre y cierra el menú del celular
     3. si hay nube configurada, pisa los textos y fotos con lo
        que guardaste en el panel
   =========================================================== */

(function () {
  "use strict";

  var cfg = window.CONFIG || {};

  /* ---------- 1. Enlaces ---------- */
  function armarEnlaces() {
    var wasap = "https://wa.me/" + (cfg.whatsapp || "") +
                "?text=" + encodeURIComponent(cfg.mensaje || "");

    document.querySelectorAll("[data-wasap]").forEach(function (a) {
      a.href = wasap;
      a.target = "_blank";
    });

    document.querySelectorAll("[data-tel]").forEach(function (a) {
      a.href = "tel:+" + (cfg.whatsapp || "");
    });

    document.querySelectorAll("[data-mapa]").forEach(function (a) {
      a.href = "https://www.google.com/maps/search/?api=1&query=" +
               encodeURIComponent(cfg.mapa || "");
    });
  }

  /* ---------- 2. Menú del celular ---------- */
  function armarMenu() {
    var boton = document.querySelector(".menu-boton");
    var menu  = document.getElementById("menu");
    if (!boton || !menu) return;

    function cerrar() {
      menu.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
    }

    boton.addEventListener("click", function () {
      var abierto = menu.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto ? "true" : "false");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") cerrar();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") cerrar();
    });
  }

  /* ---------- 3. Fotos que faltan ---------- */
  // En vez de un cuadro roto, se ve un hueco rayado que dice qué archivo falta.
  function marcarFotosQueFaltan() {
    document.querySelectorAll(".foto img").forEach(function (img) {
      function marcar() { img.closest(".foto").classList.add("sin-foto"); }
      if (img.complete && img.naturalWidth === 0) marcar();
      img.addEventListener("error", marcar);
      img.addEventListener("load", function () {
        if (img.naturalWidth > 0) img.closest(".foto").classList.remove("sin-foto");
      });
    });
  }

  /* ---------- 4. Contenido guardado en la nube ---------- */
  function traerDeLaNube() {
    var n = cfg.nube || {};
    if (!n.url || !n.clave) return;            // sin nube: se queda el texto del HTML

    fetch(n.url.replace(/\/+$/, "") + "/rest/v1/contenido?select=clave,valor", {
      headers: { apikey: n.clave, Authorization: "Bearer " + n.clave }
    })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(aplicar)
      .catch(function () { /* si la nube no responde, la web igual se ve */ });
  }

  function aplicar(filas) {
    if (!Array.isArray(filas)) return;

    filas.forEach(function (f) {
      if (!f || !f.clave || f.valor === null || f.valor === "") return;

      document.querySelectorAll('[data-t="' + f.clave + '"]').forEach(function (el) {
        el.textContent = f.valor;
      });

      document.querySelectorAll('[data-img="' + f.clave + '"]').forEach(function (el) {
        el.src = f.valor;
      });
    });

    marcarFotosQueFaltan();
  }

  /* ---------- Arranque ---------- */
  function arrancar() {
    armarEnlaces();
    armarMenu();
    marcarFotosQueFaltan();
    traerDeLaNube();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})();
