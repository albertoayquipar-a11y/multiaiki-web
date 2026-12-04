/* ===========================================================
   MULTIAIKI — lo común de la página

   1. arma los enlaces de WhatsApp, teléfono y mapa
   2. abre y cierra el menú del celular
   3. marca las fotos que faltan
   4. esconde la tira de aviso si está vacía
   5. si hay nube configurada, pisa los textos con lo del panel
   =========================================================== */

window.WEB = (function () {
  "use strict";

  var cfg = window.CONFIG || {};

  /* ---------- Enlaces ---------- */
  function enlaceWasap(mensaje) {
    return "https://wa.me/" + (cfg.whatsapp || "") +
           "?text=" + encodeURIComponent(mensaje || cfg.mensaje || "");
  }

  function armarEnlaces(raiz) {
    (raiz || document).querySelectorAll("[data-wasap]").forEach(function (a) {
      a.href = enlaceWasap(a.dataset.wasap || "");
      a.target = "_blank";
    });
    (raiz || document).querySelectorAll("[data-tel]").forEach(function (a) {
      a.href = "tel:+" + (cfg.whatsapp || "");
    });
    (raiz || document).querySelectorAll("[data-mapa]").forEach(function (a) {
      a.href = "https://www.google.com/maps/search/?api=1&query=" +
               encodeURIComponent(cfg.mapa || "");
    });
  }

  /* ---------- Menú del celular ---------- */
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
      if (e.target.closest("a, button")) cerrar();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") cerrar();
    });
  }

  /* ---------- Botones que llevan a una sección ---------- */
  function armarSaltos() {
    document.querySelectorAll("[data-ir]").forEach(function (b) {
      b.addEventListener("click", function () {
        var destino = document.querySelector(b.dataset.ir);
        if (destino) destino.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---------- Fotos que faltan ---------- */
  // En vez de un cuadro roto, se ve un hueco rayado que dice qué falta.
  // Si la foto se llama .png o .jpeg en vez de .jpg, la buscamos igual.
  // Así nadie tiene que renombrar nada a mano.
  var EXTENSIONES = [".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG"];

  function marcarFotos(raiz) {
    (raiz || document).querySelectorAll(".foto img").forEach(function (img) {
      if (img.dataset.vigilada) return;   // no amarrar dos veces el mismo <img>
      img.dataset.vigilada = "1";

      function marcar() {
        var caja = img.closest(".foto");
        if (caja) caja.classList.add("sin-foto");
      }

      // Prueba la misma ruta con otra extensión. Solo para las fotos de la
      // carpeta; las de la nube vienen con su dirección exacta.
      function probarOtraExtension() {
        var src = img.getAttribute("src") || "";
        if (src.indexOf("fotos/") !== 0) return false;

        var base = img.dataset.base;
        if (!base) {
          base = src.replace(/\.[^.\/]+$/, "");
          img.dataset.base = base;
          img.dataset.suExtension = (src.match(/\.[^.\/]+$/) || [""])[0];
        }

        var i = Number(img.dataset.intento || 0);
        while (i < EXTENSIONES.length && EXTENSIONES[i] === img.dataset.suExtension) i++;
        if (i >= EXTENSIONES.length) return false;

        img.dataset.intento = i + 1;
        img.src = base + EXTENSIONES[i];
        return true;
      }

      function fallo() {
        if (!probarOtraExtension()) marcar();
      }

      if (img.complete && img.naturalWidth === 0) fallo();
      img.addEventListener("error", fallo);
      img.addEventListener("load", function () {
        var caja = img.closest(".foto");
        if (caja && img.naturalWidth > 0) caja.classList.remove("sin-foto");
      });
    });
  }

  /* ---------- La tira de aviso solo aparece si tiene texto ---------- */
  function revisarAviso() {
    var tira = document.getElementById("aviso-tira");
    if (!tira) return;
    var texto = tira.textContent.replace(/\s+/g, "");
    tira.hidden = texto === "";
  }

  /* ---------- Textos guardados en la nube ---------- */
  function traerDeLaNube() {
    var n = cfg.nube || {};
    if (!n.url || !n.clave) { revisarAviso(); return; }

    fetch(n.url.replace(/\/+$/, "") + "/rest/v1/contenido?select=clave,valor", {
      headers: { apikey: n.clave }
    })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(aplicar)
      .catch(function () { /* si la nube no responde, la web igual se ve */ })
      .finally(revisarAviso);
  }

  function aplicar(filas) {
    if (!Array.isArray(filas)) return;
    filas.forEach(function (f) {
      if (!f || !f.clave || f.valor === null) return;
      document.querySelectorAll('[data-t="' + f.clave + '"]').forEach(function (el) {
        el.textContent = f.valor;
      });
      document.querySelectorAll('[data-img="' + f.clave + '"]').forEach(function (el) {
        if (f.valor) el.src = f.valor;
      });
    });
    marcarFotos();
  }

  /* ---------- Arranque ---------- */
  function arrancar() {
    armarEnlaces();
    armarMenu();
    armarSaltos();
    marcarFotos();
    traerDeLaNube();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }

  // Lo que necesitan los otros archivos
  return { enlaceWasap: enlaceWasap, armarEnlaces: armarEnlaces, marcarFotos: marcarFotos };
})();
