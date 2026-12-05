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
  var EXTENSIONES = [".jpg", ".jpeg", ".png", ".webp", ".JPG"];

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
    ponerVideoDelBanner();
    traerDeLaNube();
  }

  /* ---------- El video del banner ----------
     Solo si hay uno puesto en config.js. Va DETRÁS del velo y encima
     de la foto; si el navegador no lo puede reproducir (datos, un
     celular viejo, el ahorro de batería), la foto se queda y nadie
     se entera. Nunca lleva sonido: una página que suena sola espanta. */
  function ponerVideoDelBanner() {
    var archivo = cfg.bannerVideo;
    if (!archivo) return;

    // Si el visitante pidió menos movimiento, ni lo descargamos:
    // el video no se le iba a mostrar igual y son 2 MB de sus datos.
    var quieto = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (quieto && quieto.matches) return;

    var fondo = document.querySelector(".portada-fondo");
    if (!fondo) return;

    // La foto manda primero: se queda sola los segundos que diga
    // config.js y recién después entra el video. Lo empezamos a bajar
    // 8 segundos antes, para que cuando le toque ya esté listo. Si la
    // conexión es lenta y no alcanza, no pasa nada: la foto se queda
    // hasta que el video pueda correr de verdad.
    var espera = Number(cfg.bannerVideoEspera);
    if (!isFinite(espera) || espera < 0) espera = 0;
    var alistar = Math.max(0, espera - 8);

    if (alistar === 0) armar();
    else setTimeout(armar, alistar * 1000);

    function armar() {
      var foto = fondo.querySelector("img");

      var video = document.createElement("video");
      video.className = "portada-video";
      video.preload = "auto";     // antes del src: después ya no le hace caso
      video.src = archivo;
      video.loop = true;
      video.playsInline = true;
      video.muted = true;            // sin esto, el navegador no lo deja arrancar
      video.setAttribute("muted", "");
      video.setAttribute("aria-hidden", "true");
      video.tabIndex = -1;
      if (foto) video.poster = foto.getAttribute("src");

      // si no carga, que no quede un hueco negro encima de la foto
      video.addEventListener("error", function () { video.remove(); });

      // Aparece recién cuando ya está corriendo, encima de la foto.
      // Ojo: el aviso "playing" llegaba con varios segundos de atraso en la
      // web publicada. El reloj del video no miente: apenas avanza, está
      // andando de verdad.
      function yaAnda() {
        if (video.currentTime <= 0) return;
        video.classList.add("corriendo");
        video.removeEventListener("timeupdate", yaAnda);
      }
      video.addEventListener("timeupdate", yaAnda);
      video.addEventListener("playing", yaAnda);

      fondo.insertBefore(video, fondo.firstChild);
      video.load();               // que empiece a bajar ya, sin esperar el play

      var cuanto = (espera - alistar) * 1000;
      if (cuanto <= 0) darPlay();
      else setTimeout(darPlay, cuanto);

      function darPlay() {
        var promesa = video.play();
        if (promesa && promesa.catch) promesa.catch(function () { video.remove(); });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }

  // Lo que necesitan los otros archivos
  return { enlaceWasap: enlaceWasap, armarEnlaces: armarEnlaces, marcarFotos: marcarFotos };
})();
