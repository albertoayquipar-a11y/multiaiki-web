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
  // En vez de un cuadro roto, se ve un hueco liso con textura de tela.
  // El cliente NO ve el nombre del archivo: eso queda solo para ti.
  // Para ver qué fotos faltan y cómo se llaman, abre la web con
  // ?revisar al final, por ejemplo:  .../multiaiki-web/?revisar
  // Si la foto se llama .png o .jpeg en vez de .jpg, la buscamos igual.
  // Así nadie tiene que renombrar nada a mano.
  var EXTENSIONES = [".jpg", ".jpeg", ".png", ".webp", ".JPG"];
  var REVISAR = /[?&]revisar\b/.test(location.search);
  if (REVISAR) document.documentElement.classList.add("revisar");

  function marcarFotos(raiz) {
    (raiz || document).querySelectorAll(".foto img").forEach(function (img) {
      if (img.dataset.vigilada) return;   // no amarrar dos veces el mismo <img>
      img.dataset.vigilada = "1";

      function marcar() {
        var caja = img.closest(".foto");
        if (!caja) return;
        caja.classList.add("sin-foto");
        // el aviso con el nombre del archivo no se lee en voz alta al cliente
        var aviso = caja.querySelector(".falta");
        if (aviso && !REVISAR) aviso.setAttribute("aria-hidden", "true");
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
    armarBanner();
    traerDeLaNube();
  }

  /* ---------- El video del banner ----------
     Solo si hay uno puesto en config.js. Va DETRÁS del velo y encima
     de la foto; si el navegador no lo puede reproducir (datos, un
     celular viejo, el ahorro de batería), la foto se queda y nadie
     se entera. Nunca lleva sonido: una página que suena sola espanta. */
  function armarBanner() {
    var cola = document.getElementById("portada-cola");
    if (!cola) return;

    var fila    = document.getElementById("portada-puntos");
    var portada = document.querySelector(".portada");
    var texto   = portada && portada.querySelector(".portada-texto");

    var segundos = Number(cfg.bannerSegundos);
    if (!isFinite(segundos) || segundos <= 0) segundos = 12;

    // Quien pidió "menos movimiento" no recibe ni el paso solo ni el video:
    // se queda con la primera lámina y los botoncitos, que sí responden.
    var quieto = !!(window.matchMedia &&
                    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var laminas = [];
    var i = 0, reloj = null;
    var video = null, videoPedido = false;

    cola.querySelectorAll(".portada-lamina").forEach(function (el) {
      var img = el.querySelector("img");
      if (img && el.dataset.foco) img.style.objectPosition = el.dataset.foco;
      // la lámina "sola" se muestra entera, y el hueco que queda se
      // rellena con la misma imagen borrosa (lo pinta el CSS)
      if (img && el.dataset.sola === "si") {
        el.style.setProperty("--lamina", 'url("' + img.getAttribute("src") + '")');
      }
      if (img) img.addEventListener("error", function () {
        // se cayó una foto: fuera de la cola, y que siga la de al lado
        pintarPuntos();
        mostrar(i);
      });
      laminas.push({ el: el, sola: el.dataset.sola === "si", video: false });
    });

    if (!laminas.length) return;

    // Solo cuentan las que de verdad tienen foto.
    function vivas() {
      return laminas.filter(function (l) {
        return !l.el.classList.contains("sin-foto");
      });
    }

    /* ---------- Mostrar una ---------- */
    function mostrar(n) {
      var v = vivas();
      if (!v.length) return;

      i = ((n % v.length) + v.length) % v.length;
      var actual = v[i];

      laminas.forEach(function (l) {
        var activa = (l === actual);
        l.el.classList.toggle("activa", activa);
        if (!l.video) return;
        if (activa) { var p = l.el.play(); if (p && p.catch) p.catch(function () {}); }
        else l.el.pause();
      });

      // Una lámina "sola" trae sus propias letras: fuera el título y el velo.
      var sola = !!actual.sola;
      if (portada) portada.classList.toggle("sin-velo", sola);
      if (texto) {
        texto.classList.toggle("escondido", sola);
        try { texto.inert = sola; } catch (e) {}
      }

      pintarSeleccion();

      // El video se empieza a bajar una lámina antes de que le toque.
      if (!videoPedido && i >= v.filter(function (l) { return !l.video; }).length - 1) {
        prepararVideo();
      }

      programar();
    }

    function programar() {
      clearTimeout(reloj);
      if (quieto) return;
      var v = vivas();
      if (v.length < 2) return;
      var actual = v[i];
      var dura = (actual.video && isFinite(actual.el.duration) && actual.el.duration > 1)
                 ? actual.el.duration : segundos;
      reloj = setTimeout(function () { mostrar(i + 1); }, dura * 1000);
    }

    /* ---------- Los botoncitos redondos ---------- */
    function pintarPuntos() {
      if (!fila) return;
      var v = vivas();
      if (v.length < 2) { fila.innerHTML = ""; fila.hidden = true; return; }
      fila.hidden = false;
      fila.innerHTML = v.map(function (l, k) {
        return '<button type="button" class="portada-punto" data-lamina="' + k +
               '" aria-label="Imagen ' + (k + 1) + ' de ' + v.length + '"></button>';
      }).join("");
      fila.querySelectorAll("[data-lamina]").forEach(function (b) {
        b.addEventListener("click", function () { mostrar(Number(b.dataset.lamina)); });
      });
      pintarSeleccion();
    }

    function pintarSeleccion() {
      if (!fila) return;
      fila.querySelectorAll("[data-lamina]").forEach(function (b, k) {
        if (k === i) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
    }

    /* ---------- El video es una lámina más ----------
       Entra a la cola recién cuando puede correr de verdad. Si no carga
       (datos, celular viejo), simplemente nunca entra y nadie se entera. */
    function prepararVideo() {
      if (videoPedido) return;
      videoPedido = true;
      if (!cfg.bannerVideo || quieto) return;

      video = document.createElement("video");
      video.className = "portada-lamina portada-video";
      video.preload = "auto";          // antes del src: después ya no le hace caso
      video.src = cfg.bannerVideo;
      video.loop = true;
      video.playsInline = true;
      video.muted = true;              // sin esto, el navegador no lo deja arrancar
      video.setAttribute("muted", "");
      video.setAttribute("aria-hidden", "true");
      video.tabIndex = -1;

      video.addEventListener("error", soltarVideo);
      video.addEventListener("canplay", function () {
        if (laminas.some(function (l) { return l.video; })) return;
        laminas.push({ el: video, sola: false, video: true });
        pintarPuntos();
        programar();                   // por si había una sola lámina y no había reloj
      });

      cola.appendChild(video);
      video.load();
    }

    function soltarVideo() {
      laminas = laminas.filter(function (l) { return !l.video; });
      if (video) video.remove();
      video = null;
      pintarPuntos();
      mostrar(i);
    }

    pintarPuntos();
    mostrar(0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }

  // Lo que necesitan los otros archivos
  return { enlaceWasap: enlaceWasap, armarEnlaces: armarEnlaces, marcarFotos: marcarFotos };
})();
