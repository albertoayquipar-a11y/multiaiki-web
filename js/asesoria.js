/* ===========================================================
   MULTIAIKI — "No sé qué material usar"

   El cliente que entra no sabe qué es un chenille ni una napa.
   Sabe que va a tapizar los asientos de su auto. Esto le pregunta
   DOS cosas y le dice qué material le conviene y por qué.

   ⚠️  LO QUE DICE ACÁ ES LO QUE RECOMIENDA LA TIENDA.
   Los textos de "porque" son un BORRADOR escrito con lo que se
   sabe del oficio en general. Hay que leerlos y corregirlos: si
   la web recomienda algo que en el mostrador no recomendarías,
   el cliente llega pidiendo lo que no es.

   Para agregar un trabajo nuevo (carpas, colchones, lo que sea):
   se copia un bloque de "proyectos" y se cambia. Las familias
   válidas son las de js/productos.js: espumas, telas, cueros.
   =========================================================== */

window.ASESORIA = {

  proyectos: [

    /* ---------------- AUTO ---------------- */
    {
      id: "auto",
      nombre: "Mi auto",
      pie: "Asientos, puertas, cielo raso",
      icono: "auto",
      foto: "fotos/asesoria-auto.webp",
      partes: [
        {
          id: "asientos",
          nombre: "Asientos",
          frase: "los asientos de mi auto",
          recomienda: [
            {
              familia: "cueros",
              porque: "Es lo que más se usa en asientos: aguanta el roce de " +
                      "entrar y salir todos los días, el sol y el calor del " +
                      "auto parado, y se limpia pasando un paño."
            },
            {
              familia: "telas",
              porque: "Si no quieres que el asiento se caliente tanto ni que " +
                      "resbale, la tela es más fresca. A cambio, cuesta más " +
                      "limpiarla cuando se mancha."
            },
            {
              familia: "espumas",
              porque: "Debajo del forro va la espuma. Es la que le devuelve la " +
                      "forma al asiento hundido: cambiar solo el forro deja el " +
                      "asiento igual de bajo."
            }
          ]
        },
        {
          id: "puertas",
          nombre: "Puertas",
          frase: "los paneles de las puertas de mi auto",
          recomienda: [
            {
              familia: "cueros",
              porque: "El panel se suele hacer del mismo material del asiento " +
                      "para que combine. En la puerta sufre menos, así que dura " +
                      "más que el del asiento."
            },
            {
              familia: "espumas",
              porque: "Una espuma delgada debajo le da cuerpo al panel y tapa " +
                      "las imperfecciones del plástico de abajo."
            }
          ]
        },
        {
          id: "techo",
          nombre: "Cielo raso",
          frase: "el cielo raso (techo) de mi auto",
          recomienda: [
            {
              familia: "telas",
              porque: "El techo va en tela, no en cuero: tiene que ser liviana " +
                      "para que no se despegue y se caiga con el calor."
            },
            {
              familia: "espumas",
              porque: "Va pegada a una espuma delgada (laminada). Por eso el " +
                      "techo se ve parejo y no se marcan los fierros."
            }
          ]
        }
      ]
    },

    /* ---------------- MUEBLES ---------------- */
    {
      id: "muebles",
      nombre: "Muebles",
      pie: "Sofá, sillas, cabecera de cama",
      icono: "mueble",
      foto: "fotos/asesoria-muebles.webp",
      partes: [
        {
          id: "sofa",
          nombre: "Sofá o juego de sala",
          frase: "mi juego de sala",
          recomienda: [
            {
              familia: "telas",
              porque: "Es lo clásico para sala: abriga, no resbala y hay mucho " +
                      "color para combinar con el ambiente."
            },
            {
              familia: "cueros",
              porque: "Si hay niños o mascotas, conviene: lo que se derrama se " +
                      "limpia de una pasada y no queda la mancha."
            },
            {
              familia: "espumas",
              porque: "El relleno del asiento. De la densidad que elijas depende " +
                      "que al año no se hunda; es donde no hay que ahorrar."
            }
          ]
        },
        {
          id: "sillas",
          nombre: "Sillas de comedor",
          frase: "las sillas de mi comedor",
          recomienda: [
            {
              familia: "cueros",
              porque: "En el comedor se cae comida. Con cuero se limpia al toque; " +
                      "con tela, la mancha se queda."
            },
            {
              familia: "espumas",
              porque: "Una espuma firme y delgada: la silla tiene que quedar " +
                      "cómoda sin verse abultada."
            }
          ]
        },
        {
          id: "cabecera",
          nombre: "Cabecera de cama",
          frase: "la cabecera de mi cama",
          recomienda: [
            {
              familia: "telas",
              porque: "Acá manda el gusto: es lo primero que se ve del " +
                      "dormitorio y casi no sufre roce."
            },
            {
              familia: "cueros",
              porque: "Si la quieres de un color parejo y fácil de pasarle un " +
                      "paño, el cuero sintético da ese acabado."
            },
            {
              familia: "espumas",
              porque: "Espuma delgada, para que quede mullida sin abultar."
            }
          ]
        }
      ]
    },

    /* ---------------- CUALQUIER OTRA COSA ---------------- */
    {
      id: "otro",
      nombre: "Otro trabajo",
      pie: "Cuéntanos qué vas a tapizar",
      icono: "pregunta",
      foto: "fotos/asesoria-otro.webp",
      directo: true,
      frase: "un trabajo que no estaba en la lista"
    }
  ]
};


/* ===========================================================
   El asistente en pantalla
   Dos toques y la respuesta. Nada se guarda, nada se envía:
   todo pasa en la misma página.
   =========================================================== */
window.ASESOR = (function () {
  "use strict";

  var caja = document.getElementById("asesor");
  if (!caja || !window.ASESORIA) return {};

  var ICONOS = {
    auto: '<path d="M3 13l2.2-5.2A2 2 0 0 1 7 6.5h10a2 2 0 0 1 1.8 1.3L21 13"/>' +
          '<path d="M3 13h18v4.5h-2.2a1.8 1.8 0 0 1-3.6 0H8.8a1.8 1.8 0 0 1-3.6 0H3z"/>',
    mueble: '<path d="M4.5 11.5V8a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3.5"/>' +
            '<path d="M2 13a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v5.5H2z"/>',
    pregunta: '<path d="M21 12a8.4 8.4 0 0 1-12.1 7.4L4 20.8l1.5-4.6A8.4 8.4 0 1 1 21 12z"/>' +
              '<path d="M9.8 9.9a2.3 2.3 0 1 1 2.9 2.2c-.5.2-.8.6-.8 1.1v.4"/>'
  };

  var proyectoAbierto = null;

  pintarProyectos();

  /* ---------- Paso 1: qué vas a tapizar ---------- */
  function pintarProyectos() {
    proyectoAbierto = null;

    var tarjetas = window.ASESORIA.proyectos.map(function (p) {
      return '<button type="button" class="asesor-opcion" data-proyecto="' + p.id + '">' +
               retrato(p) +
               '<span class="asesor-cuerpo">' +
                 icono(p.icono) +
                 '<strong>' + escapar(p.nombre) + '</strong>' +
                 '<small>' + escapar(p.pie) + '</small>' +
               '</span>' +
             '</button>';
    }).join("");

    caja.innerHTML =
      '<p class="asesor-paso">Paso 1 de 2</p>' +
      '<h3 class="asesor-pregunta">¿Qué vas a tapizar?</h3>' +
      '<div class="asesor-opciones">' + tarjetas + '</div>';

    if (window.WEB && window.WEB.marcarFotos) window.WEB.marcarFotos(caja);

    caja.querySelectorAll("[data-proyecto]").forEach(function (b) {
      b.addEventListener("click", function () { elegirProyecto(b.dataset.proyecto); });
    });
  }

  function elegirProyecto(id) {
    var p = buscarProyecto(id);
    if (!p) return;

    // "Otro trabajo" no tiene partes: va derecho a preguntar.
    if (p.directo) { preguntarPorWasap(p.frase); return; }

    proyectoAbierto = p;

    var chips = p.partes.map(function (parte) {
      return '<button type="button" class="asesor-parte" data-parte="' + parte.id + '">' +
               escapar(parte.nombre) +
             '</button>';
    }).join("");

    caja.innerHTML =
      '<p class="asesor-paso">Paso 2 de 2 · ' + escapar(p.nombre) + '</p>' +
      '<h3 class="asesor-pregunta">¿Qué parte?</h3>' +
      '<div class="asesor-partes">' + chips + '</div>' +
      volver();

    caja.querySelectorAll("[data-parte]").forEach(function (b) {
      b.addEventListener("click", function () { mostrarRespuesta(b.dataset.parte); });
    });
    conectarVolver();
  }

  /* ---------- La respuesta ---------- */
  function mostrarRespuesta(idParte) {
    var p = proyectoAbierto;
    var parte = p.partes.find(function (x) { return x.id === idParte; });
    if (!parte) return;

    var fichas = parte.recomienda.map(function (r) {
      var fam = familia(r.familia);
      // Si esa familia todavía no tiene nada en la web, el botón no
      // promete una lista: abre el contacto con la pregunta escrita.
      var hay = !(window.CATALOGO && window.CATALOGO.cuantosEn) ||
                window.CATALOGO.cuantosEn(r.familia) > 0;
      return '<li class="asesor-ficha">' +
               '<div class="asesor-ficha-cabeza">' +
                 '<strong>' + escapar(fam.nombre) + '</strong>' +
                 '<button type="button" class="asesor-ver" data-familia="' +
                   escapar(r.familia) + '">' +
                   (hay ? "Ver los que tenemos" : "Preguntar qué hay") + '</button>' +
               '</div>' +
               '<p>' + escapar(r.porque) + '</p>' +
             '</li>';
    }).join("");

    caja.innerHTML =
      '<p class="asesor-paso">' + escapar(p.nombre) + ' · ' + escapar(parte.nombre) + '</p>' +
      '<h3 class="asesor-pregunta">Para eso te sirve:</h3>' +
      '<ul class="asesor-fichas">' + fichas + '</ul>' +
      '<p class="asesor-nota">Esto es una guía rápida. Cuéntanos el modelo y el ' +
        'uso que le vas a dar y te decimos exactamente cuál llevar y cuánto ' +
        'metraje necesitas.</p>' +
      '<div class="asesor-abajo">' +
        '<button type="button" class="boton boton-rojo boton-grande" id="asesor-wasap">' +
          'Preguntar por WhatsApp' +
        '</button>' +
        volver() +
      '</div>';

    caja.querySelectorAll("[data-familia]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (window.CATALOGO && window.CATALOGO.verFamilia) {
          window.CATALOGO.verFamilia(b.dataset.familia);
        }
      });
    });

    var wasap = document.getElementById("asesor-wasap");
    if (wasap) {
      wasap.addEventListener("click", function () { preguntarPorWasap(parte.frase); });
    }
    conectarVolver();
  }

  function preguntarPorWasap(frase) {
    var texto = "Hola, los vi en su página web. Voy a tapizar " + frase +
                " y no sé qué material me conviene. ¿Me ayudan?";
    window.open(window.WEB.enlaceWasap(texto), "_blank");
  }

  /* ---------- Cositas ---------- */
  function volver() {
    return '<button type="button" class="asesor-volver" id="asesor-volver">' +
             '‹ Empezar de nuevo' +
           '</button>';
  }

  function conectarVolver() {
    var b = document.getElementById("asesor-volver");
    if (b) b.addEventListener("click", pintarProyectos);
  }

  function buscarProyecto(id) {
    return window.ASESORIA.proyectos.find(function (p) { return p.id === id; });
  }

  function familia(id) {
    var f = (window.FAMILIAS || []).find(function (x) { return x.id === id; });
    return f || { id: id, nombre: id };
  }

  /* La foto de la tarjeta. Si el archivo no está, sale el rayado de
     siempre con el nombre que hay que ponerle — igual que el resto de
     la web. Va en <span> y no en <figure> porque esto vive dentro de
     un <button>, y ahí un <figure> no es HTML válido. */
  function retrato(p) {
    if (!p.foto) return "";
    return '<span class="foto asesor-foto">' +
             '<img src="' + escapar(p.foto) + '" alt="" loading="lazy">' +
             '<span class="falta">Falta la foto <code>' + escapar(p.foto) + '</code></span>' +
           '</span>';
  }

  function icono(cual) {
    var d = ICONOS[cual] || ICONOS.pregunta;
    return '<svg class="asesor-icono" viewBox="0 0 24 24" fill="none" ' +
             'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" ' +
             'stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  function escapar(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  return { reiniciar: pintarProyectos };
})();
