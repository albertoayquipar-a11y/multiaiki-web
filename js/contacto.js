/* ===========================================================
   MULTIAIKI — contacto

   Un solo botón "Contactar" en toda la página. Abre una ventana con
   las tres formas reales de hablar con la tienda: WhatsApp, llamada
   o dejar los datos. Nada de botones que llevan a otro botón.

   Si se abre desde un producto, el mensaje de WhatsApp ya va escrito
   con el nombre de ese material.
   =========================================================== */

window.CONTACTO = (function () {
  "use strict";

  var ventana, opciones, forma, sobre, avisoForma, ultimoFoco = null;
  var producto = null;

  var $ = function (id) { return document.getElementById(id); };

  document.addEventListener("DOMContentLoaded", function () {
    ventana    = $("ventana-contacto");
    opciones   = $("contacto-opciones");
    forma      = $("contacto-forma");
    sobre      = $("contacto-sobre");
    avisoForma = $("aviso-forma");

    document.querySelectorAll("[data-contactar]").forEach(function (b) {
      b.addEventListener("click", function () {
        abrir(null, b.dataset.contactar === "datos");
      });
    });

    ventana.querySelectorAll("[data-cerrar]").forEach(function (b) {
      b.addEventListener("click", cerrar);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ventana.hidden) cerrar();
    });

    $("ir-a-datos").addEventListener("click", function () { verForma(true); });
    $("volver-opciones").addEventListener("click", function () { verForma(false); });

    forma.addEventListener("submit", enviar);
    ["f-nombre", "f-celular"].forEach(function (id) {
      $(id).addEventListener("blur", function () { revisar(id); });
      $(id).addEventListener("input", function () { marcar(id, true); });
    });
  });

  /* ---------- Abrir y cerrar ---------- */
  function abrir(p, directoADatos) {
    producto = p || null;
    ultimoFoco = document.activeElement;

    var mensaje = producto
      ? (producto.mensajeWasap ||
         "Hola, los vi en su página web. Quisiera consultar por: " + producto.nombre +
         " (" + producto.codigo + ").")
      : (window.CONFIG.mensaje || "Hola, los vi en su página web.");

    ventana.querySelectorAll("[data-wasap]").forEach(function (a) { a.dataset.wasap = mensaje; });
    window.WEB.armarEnlaces(ventana);

    // Una familia entera (por ejemplo "Espumas") no tiene código.
    sobre.textContent = producto
      ? "Sobre: " + producto.nombre + (producto.codigo ? " · " + producto.codigo : "")
      : "";
    sobre.hidden = !producto;

    $("f-producto").value = producto
      ? producto.nombre + (producto.codigo ? " (" + producto.codigo + ")" : "")
      : "";

    verForma(!!directoADatos);
    ventana.hidden = false;
    document.body.classList.add("sin-scroll");
    ventana.querySelector(".ventana-cerrar").focus();
  }

  function cerrar() {
    ventana.hidden = true;
    document.body.classList.remove("sin-scroll");
    avisoForma.hidden = true;
    if (ultimoFoco) ultimoFoco.focus();
  }

  function verForma(si) {
    opciones.hidden = si;
    forma.hidden = !si;
    avisoForma.hidden = true;
    if (si) $("f-nombre").focus();
  }

  /* ---------- Revisar lo que escribió ---------- */
  function revisar(id) {
    var v = $(id).value.trim();
    var bien = id === "f-nombre"
      ? v.length >= 2
      : v.replace(/\D/g, "").length === 9;
    marcar(id, bien);
    return bien;
  }

  function marcar(id, bien) {
    var campo = $(id);
    var error = campo.parentElement.querySelector(".error");
    campo.classList.toggle("mal", !bien);
    if (error) error.hidden = bien;
  }

  /* ---------- Enviar ---------- */
  function enviar(e) {
    e.preventDefault();

    var nombreOk  = revisar("f-nombre");
    var celularOk = revisar("f-celular");
    if (!nombreOk || !celularOk) {
      $(nombreOk ? "f-celular" : "f-nombre").focus();
      return;
    }

    // ⚠️ Todavía no hay servidor que reciba esto. Para no mentirle al
    // cliente diciéndole "guardado", el mensaje se arma y se manda por
    // WhatsApp, que sí llega. El día que haya base de datos o Google
    // Sheets, se agrega aquí el envío y se deja igual el resto.
    var texto =
      "Hola, les dejo mis datos desde la página web:\n" +
      "· Nombre: " + $("f-nombre").value.trim() + "\n" +
      "· Celular: " + $("f-celular").value.trim() + "\n" +
      ($("f-producto").value.trim() ? "· Material: " + $("f-producto").value.trim() + "\n" : "") +
      ($("f-mensaje").value.trim()  ? "· Mensaje: "  + $("f-mensaje").value.trim()        : "");

    window.open(window.WEB.enlaceWasap(texto), "_blank");

    avisoForma.textContent = "Listo. Se abrió WhatsApp con tus datos ya escritos: solo dale enviar.";
    avisoForma.hidden = false;
    forma.reset();
  }

  return { abrir: abrir, cerrar: cerrar };
})();
