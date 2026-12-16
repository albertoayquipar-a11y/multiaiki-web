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
      var cuantos = cuantosEn(f.id);
      // Una familia sin productos cargados todavía no lleva a una lista
      // vacía: abre el contacto con la pregunta ya escrita.
      var etiquetaCuantos = cuantos === 0 ? "Pregúntanos qué hay"
                          : cuantos + (cuantos === 1 ? " material" : " materiales");

      var b = document.createElement("button");
      b.className = "tarjeta-categoria";
      b.innerHTML =
        '<span class="foto">' +
          '<img src="fotos/' + f.id + '.jpg" alt="" loading="lazy" decoding="async">' +
          '<span class="falta">Falta la foto <code>fotos/' + f.id + '.jpg</code></span>' +
        '</span>' +
        '<span class="cuerpo">' +
          '<strong>' + f.nombre + '</strong>' +
          '<small>' + f.descripcion + '</small>' +
          '<span class="cuantos">' + etiquetaCuantos + '</span>' +
        '</span>';

      b.addEventListener("click", function () {
        if (cuantos === 0) { preguntarPorFamilia(f); return; }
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

    // Solo las familias que tienen algo cargado: un filtro que lleva a
    // una lista vacía no le sirve a nadie.
    var lista = [{ id: "todas", nombre: "Todas" }].concat(
      familias.filter(function (f) { return cuantosEn(f.id) > 0; })
    );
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

  // Un color puede ser un texto suelto ("Negro") o venir con su foto
  // ({ nombre, tono, foto, mini }). Aquí siempre salen los nombres.
  function nombresColor(p) {
    return (p.colores || []).map(function (c) {
      return typeof c === "string" ? c : c.nombre;
    });
  }

  // Solo los que traen foto arman muestrario.
  function conFoto(p) {
    return (p.colores || []).filter(function (c) {
      return c && typeof c === "object" && c.foto;
    });
  }

  function escapar(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Busca en todo lo que el cliente podría escribir: nombre, código,
  // familia, color, características y para qué sirve.
  function coincide(p, palabras) {
    var paja = [
      p.nombre, p.codigo, p.descripcion,
      nombreFamilia(p.familia), descripcionFamilia(p.familia),
      nombresColor(p).join(" "),
      (p.caracteristicas || []).join(" "),
      (p.aplicaciones || []).join(" "),
      p.medidas
    ].join(" ");
    var limpio = sinTildes(paja);
    return palabras.every(function (w) { return limpio.indexOf(w) !== -1; });
  }

  // "pranna negro" no es lo mismo que "pranna". Si una de las palabras
  // es el nombre de un color, hay que enseñarle ESE color, no el primero
  // del muestrario. Gana el nombre exacto: "rojo" antes que "rojo cerezo".
  function colorBuscado(p, palabras) {
    var cs = conFoto(p);
    if (!cs.length || !palabras.length) return null;

    var frase = palabras.join(" ");

    // 1. el nombre completo del color está dentro de lo que escribió.
    //    Gana el más largo: "verde esmeralda" le gana a "verde".
    var dentro = null;
    cs.forEach(function (c) {
      var nombre = sinTildes(c.nombre);
      if (frase.indexOf(nombre) === -1) return;
      if (!dentro || nombre.length > sinTildes(dentro.nombre).length) dentro = c;
    });
    if (dentro) return dentro;

    // 2. si no, basta con que una palabra aparezca en el nombre del
    //    color: quien escribe "esmer" encuentra "Verde esmeralda".
    var parcial = null;
    cs.forEach(function (c) {
      if (parcial) return;
      var nombre = sinTildes(c.nombre);
      palabras.forEach(function (w) {
        if (!parcial && w.length >= 3 && nombre.indexOf(w) !== -1) parcial = c;
      });
    });

    return parcial;
  }

  function sinTildes(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  // Así quien escribe "cuerina" encuentra los cueros sintéticos.
  function descripcionFamilia(id) {
    var f = familias.find(function (x) { return x.id === id; });
    return f ? f.descripcion : "";
  }

  function nombreFamilia(id) {
    var f = familias.find(function (x) { return x.id === id; });
    return f ? f.nombre : id;
  }

  function cuantosEn(id) {
    return productos.filter(function (p) { return p.familia === id; }).length;
  }

  function preguntarPorFamilia(f) {
    window.CONTACTO.abrir({
      nombre: f.nombre,
      mensajeWasap: "Hola, los vi en su página web. Quisiera saber qué " +
                    f.nombre.toLowerCase() + " tienen."
    });
  }

  /* La tarjeta del final: el catálogo en línea todavía no tiene todo
     lo que hay en tienda, y se dice de frente. Nombra solas las familias
     que aún no tienen nada cargado. */
  function tarjetaPreguntar() {
    var faltan = familias.filter(function (f) { return cuantosEn(f.id) === 0; })
                         .map(function (f) { return f.nombre.toLowerCase(); });
    var art = document.createElement("article");
    art.className = "tarjeta-producto tarjeta-preguntar";
    art.innerHTML =
      '<div class="cuerpo">' +
        '<h3>¿Buscas otro material?</h3>' +
        '<p class="resumen">' +
          (faltan.length
            ? "En tienda también tenemos " + unirConY(faltan) + ". Todavía no están en la web: "
            : "En tienda hay más de lo que está en la web. ") +
          "pregúntanos y te decimos qué hay, en qué colores y a cuánto." +
        '</p>' +
        '<div class="acciones">' +
          '<button class="boton boton-rojo" data-preguntar>Preguntar por WhatsApp</button>' +
        '</div>' +
      '</div>';
    art.querySelector("[data-preguntar]").addEventListener("click", function () {
      window.CONTACTO.abrir(null);
    });
    return art;
  }

  function unirConY(xs) {
    return xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " y " + xs[xs.length - 1];
  }

  /* ---------- Dibujar la lista ---------- */
  function dibujar() {
    var palabras = sinTildes(texto).split(/\s+/).filter(Boolean);

    // se limpia en TODOS, no solo en los que pasan el filtro
    productos.forEach(function (p) { p.colorHallado = null; });

    var lista = productos.filter(function (p) {
      if (filtro !== "todas" && p.familia !== filtro) return false;
      if (palabras.length && !coincide(p, palabras)) return false;
      return true;
    });

    lista.forEach(function (p) { p.colorHallado = colorBuscado(p, palabras); });

    lista.sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0); });

    rejaProd.innerHTML = "";
    lista.forEach(function (p) { rejaProd.appendChild(tarjeta(p)); });
    if (filtro === "todas" && !palabras.length) rejaProd.appendChild(tarjetaPreguntar());

    vacio.hidden = lista.length !== 0;
    conteo.textContent = lista.length === 0
      ? ""
      : lista.length + (lista.length === 1 ? " material" : " materiales") +
        (filtro === "todas" ? "" : " en " + nombreFamilia(filtro)) +
        (palabras.length ? ' para "' + texto.trim() + '"' : "");

    window.WEB.marcarFotos(rejaProd);
  }

  function tarjeta(p) {
    var hallado = p.colorHallado;
    var foto = hallado ? hallado.foto : p.foto;

    var art = document.createElement("article");
    art.className = "tarjeta-producto";
    art.innerHTML =
      '<figure class="foto">' +
        // loading="lazy": la foto se baja recién cuando la tarjeta se
        // acerca a la pantalla. En el celular con datos se nota.
        '<img src="' + escapar(foto) + '" alt="' + escapar(p.nombre) +
          (hallado ? " " + escapar(hallado.nombre) : "") + '" loading="lazy" decoding="async">' +
        '<figcaption class="falta">Falta la foto <code>' + escapar(foto) + '</code></figcaption>' +
        (p.destacado ? '<span class="sello">Destacado</span>' : '') +
      '</figure>' +
      '<div class="cuerpo">' +
        '<p class="familia">' + nombreFamilia(p.familia) + ' · ' + p.codigo + '</p>' +
        '<h3>' + p.nombre + '</h3>' +
        (hallado
          ? '<p class="color-hallado">Lo tenemos en <b>' + escapar(hallado.nombre) + '</b>' +
            (hallado.encargo ? ' <span class="sello-encargo">Por encargo</span>' : "") +
            '</p>'
          : '<p class="resumen">' + p.descripcion + '</p>') +
        tiraDeColores(p) +
        '<div class="acciones">' +
          '<button class="boton boton-linea" data-ver>Ver detalles</button>' +
          '<button class="boton boton-rojo" data-consultar>Consultar</button>' +
        '</div>' +
      '</div>';

    art.querySelector("[data-ver]").addEventListener("click", function () {
      abrirFicha(p, hallado);
    });
    art.querySelector("[data-consultar]").addEventListener("click", function () {
      window.CONTACTO.abrir(hallado ? conColor(p, hallado) : p);
    });
    return art;
  }

  // Los cuadraditos de color de la tarjeta: se ve de un vistazo que hay
  // surtido, sin cargar las fotos grandes.
  function tiraDeColores(p) {
    var cs = conFoto(p);
    if (cs.length < 2) return "";
    var TOPE = 14;
    var puntos = cs.slice(0, TOPE).map(function (c) {
      return '<span class="' + (c.encargo ? "punto-encargo" : "") + '"' +
             ' style="background:' + escapar(c.tono || "#999") + '"' +
             ' title="' + escapar(c.nombre) + (c.encargo ? " (por encargo)" : "") + '"></span>';
    }).join("");
    if (cs.length > TOPE) {
      puntos += '<span class="mas-colores">+' + (cs.length - TOPE) + '</span>';
    }
    var cuantos = cs.filter(function (c) { return c.encargo; }).length;
    var cola = cuantos === 0 ? ""
             : cuantos === cs.length ? " · todos por encargo"
             : " · " + cuantos + " por encargo";
    return '<p class="tira-colores" aria-hidden="true">' + puntos + '</p>' +
           '<p class="cuantos-colores">' + cs.length + ' colores' + cola + '</p>';
  }

  /* ---------- Ficha en ventana (no se cambia de página) ---------- */
  function abrirFicha(p, colorInicial) {
    ultimoFoco = document.activeElement;

    var muestras = conFoto(p);

    // si vino buscando "pranna negro", la ficha arranca en Negro
    var i0 = 0;
    if (colorInicial) {
      muestras.forEach(function (c, i) { if (c.id === colorInicial.id) i0 = i; });
    }

    var elegido  = muestras.length ? muestras[i0] : null;
    var primera  = elegido ? elegido.foto : p.foto;

    ficha.innerHTML =
      '<div class="ficha-reja">' +
        '<div class="ficha-columna-foto">' +
          '<figure class="foto ficha-foto">' +
            '<img id="ficha-foto" src="' + escapar(primera) + '" alt="' + escapar(p.nombre) + '">' +
            (muestras.length > 1
              ? '<button type="button" class="flecha flecha-antes" id="color-antes"' +
                  ' aria-label="Color anterior">\u2039</button>' +
                '<button type="button" class="flecha flecha-sigue" id="color-sigue"' +
                  ' aria-label="Color siguiente">\u203a</button>' +
                '<p class="contador-color" id="contador-color">' +
                  '<b id="contador-nombre">' + escapar(muestras[i0].nombre) + '</b>' +
                  '<span class="contador-n"><b id="contador-n">' + (i0 + 1) + '</b> / ' +
                    muestras.length + '</span>' +
                '</p>'
              : "") +
            '<figcaption class="falta">Falta la foto <code>' + escapar(primera) + '</code></figcaption>' +
          '</figure>' +
        '</div>' +
        '<div>' +
          '<p class="etiqueta">' + nombreFamilia(p.familia) + ' · ' + p.codigo + '</p>' +
          '<h2 id="ficha-nombre">' + p.nombre + '</h2>' +
          '<p class="resumen">' + p.descripcion + '</p>' +
          muestrario(p, muestras, i0) +
          bloque("Características", (p.caracteristicas || []).join(" · ")) +
          (muestras.length ? "" : bloque("Colores", nombresColor(p).join(", "))) +
          bloque("Medidas", p.medidas) +
          bloque("Se usa para", (p.aplicaciones || []).join(", ")) +
          (p.demo ? '<p class="demo">Datos de demostración: confirma medidas y colores antes de publicar.</p>' : "") +
          '<div class="botones">' +
            '<button class="boton boton-rojo boton-grande" id="ficha-consultar">' +
              textoDelBoton(elegido) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (muestras.length) armarMuestrario(p, muestras, i0);

    document.getElementById("ficha-consultar").addEventListener("click", function () {
      cerrarFicha();
      window.CONTACTO.abrir(colorElegido ? conColor(p, colorElegido) : p);
    });

    window.WEB.marcarFotos(ficha);
    ventana.hidden = false;
    document.body.classList.add("sin-scroll");
    ventana.querySelector(".ventana-cerrar").focus();

    // recién ahora la ventana tiene alto: ahora sí se puede asomar la
    // muestra elegida (si vino buscando "pranna negro", está por el 52)
    var activa = ficha.querySelector(".muestra.activa");
    if (activa) asomar(activa);
  }

  // ---- Muestrario de colores ----
  // Cada color es un botón con su foto chiquita. Al tocarlo, la foto
  // grande cambia. Nadie sale de la ficha ni se pierde dónde estaba.
  var colorElegido     = null;
  var productoAbierto  = null;
  var coloresAbiertos  = [];
  var indiceColor      = 0;

  // Para buscar sin que estorben las tildes: "burdeos" encuentra "Burdeós".
  function sinTildes(s) {
    return String(s || "").toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function muestrario(p, muestras, i0) {
    if (!muestras.length) return "";
    i0 = i0 || 0;
    var botones = muestras.map(function (c, i) {
      return '<button type="button" class="muestra' + (i === i0 ? " activa" : "") +
             (c.encargo ? " encargo" : "") + '"' +
             ' data-i="' + i + '" aria-pressed="' + (i === i0) + '"' +
             ' data-busca="' + escapar(sinTildes(c.nombre)) + '"' +
             ' title="' + escapar(c.nombre) + (c.encargo ? " (por encargo)" : "") + '">' +
             '<span class="muestra-foto" style="background-color:' +
               escapar(c.tono || "#999") + '">' +
               '<img src="' + escapar(c.mini || c.foto) + '" alt="" loading="lazy">' +
             '</span>' +
             '<span class="muestra-nombre">' + escapar(c.nombre) +
               (c.encargo ? '<span class="solo-lectores">, por encargo</span>' : "") +
             '</span>' +
             '</button>';
    }).join("");

    // Con pocos colores el buscador estorba; con 57 es lo primero que se busca.
    var buscador = muestras.length > 12
      ? '<input type="search" class="buscar-color" id="buscar-color"' +
        ' placeholder="Buscar un color…" aria-label="Buscar un color por su nombre">'
      : "";

    return '<div class="dato dato-colores">' +
             '<div class="colores-cabecera">' +
               '<span class="pastilla-colores">' + muestras.length + ' colores</span>' +
               buscador +
             '</div>' +
             '<div class="muestrario" role="group" aria-label="Colores de ' + escapar(p.nombre) + '">' +
               botones +
             '</div>' +
             '<p class="sin-color" id="sin-color" hidden>' +
               'Ningún color se llama así. Borra lo escrito para verlos todos.' +
             '</p>' +
             '<p class="color-elegido" id="color-elegido" role="status">' +
               letreroColor(muestras[i0]) +
             '</p>' +
             '<p class="aviso-encargo" id="aviso-encargo"' +
               (muestras[i0].encargo ? "" : " hidden") + '>' +
               'Este color lo trabajamos, pero hoy no está en tienda. ' +
               'Escríbenos y te decimos en cuánto lo conseguimos.' +
             '</p>' +
           '</div>';
  }

  function armarMuestrario(p, muestras, i0) {
    i0 = i0 || 0;
    productoAbierto = p;
    coloresAbiertos = muestras;
    indiceColor     = i0;
    colorElegido    = muestras[i0];

    engancharBuscador();
    engancharFlechas();
    engancharDedo();

    var cuenta = document.getElementById("contador-n");
    if (cuenta) cuenta.textContent = String(i0 + 1);
    var rotulo = document.getElementById("contador-nombre");
    if (rotulo) rotulo.textContent = muestras[i0].nombre;

    ficha.querySelectorAll(".muestra").forEach(function (b) {
      b.addEventListener("click", function () {
        elegirColor(Number(b.dataset.i), false);
      });
    });
  }

  // ---- El deslizador ----
  // Un solo sitio donde se cambia de color. Da igual si vino de un clic
  // en la muestra, de las flechas, de deslizar con el dedo o del teclado.
  function elegirColor(i, traerALaVista) {
    var cs = coloresAbiertos;
    if (!cs.length) return;

    if (i < 0) i = cs.length - 1;            // del primero salta al último
    if (i >= cs.length) i = 0;               // y del último al primero

    var c = cs[i];
    indiceColor  = i;
    colorElegido = c;

    ficha.querySelectorAll(".muestra").forEach(function (otro) {
      otro.classList.remove("activa");
      otro.setAttribute("aria-pressed", "false");
    });

    var boton = ficha.querySelector('.muestra[data-i="' + i + '"]');
    if (boton) {
      boton.classList.add("activa");
      boton.setAttribute("aria-pressed", "true");
      boton.hidden = false;                  // si el buscador lo tenía oculto
      if (traerALaVista) asomar(boton);
    }

    var grande = document.getElementById("ficha-foto");
    var caja   = grande ? grande.closest(".foto") : null;
    if (caja) caja.classList.remove("sin-foto");
    if (grande) {
      grande.src = c.foto;
      grande.alt = productoAbierto.nombre + " " + c.nombre;
    }

    var letra = document.getElementById("color-elegido");
    if (letra) letra.innerHTML = letreroColor(c);

    var cuenta = document.getElementById("contador-n");
    if (cuenta) cuenta.textContent = String(i + 1);

    // en el celular el nombre de abajo queda lejos: va también en la foto
    var rotulo = document.getElementById("contador-nombre");
    if (rotulo) rotulo.textContent = c.nombre;

    var nota = document.getElementById("aviso-encargo");
    if (nota) nota.hidden = !c.encargo;

    var consultar = document.getElementById("ficha-consultar");
    if (consultar) consultar.textContent = textoDelBoton(c);
  }

  // Traer la muestra a la vista SIN mover la ventana entera: scrollIntoView
  // arrastra también a los contenedores de arriba y la ficha se va de sitio.
  function asomar(el) {
    var cont = el.parentElement;
    if (!cont || cont.scrollHeight <= cont.clientHeight) return;
    var c = cont.getBoundingClientRect();
    var e = el.getBoundingClientRect();
    if (e.top < c.top) cont.scrollTop -= (c.top - e.top) + 10;
    else if (e.bottom > c.bottom) cont.scrollTop += (e.bottom - c.bottom) + 10;
  }

  function engancharFlechas() {
    var antes = document.getElementById("color-antes");
    var sigue = document.getElementById("color-sigue");
    if (antes) antes.addEventListener("click", function () { elegirColor(indiceColor - 1, true); });
    if (sigue) sigue.addEventListener("click", function () { elegirColor(indiceColor + 1, true); });
  }

  // Deslizar con el dedo sobre la foto, como en la galería del celular.
  function engancharDedo() {
    var caja = document.querySelector(".ficha-foto");
    if (!caja) return;
    var x0 = null;

    caja.addEventListener("touchstart", function (e) {
      x0 = e.changedTouches[0].clientX;
    }, { passive: true });

    caja.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var corrido = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(corrido) < 40) return;     // un roce no cuenta
      elegirColor(indiceColor + (corrido < 0 ? 1 : -1), true);
    }, { passive: true });
  }

  // Escribir "rojo" deja a la vista solo los rojos. No saca al elegido de
  // su sitio: solo esconde los demás, así que nada se mueve raro.
  function engancharBuscador() {
    var buscar = document.getElementById("buscar-color");
    if (!buscar) return;

    buscar.addEventListener("input", function () {
      var q = sinTildes(buscar.value.trim());
      var visibles = 0;

      ficha.querySelectorAll(".muestra").forEach(function (b) {
        var sale = q === "" || (b.dataset.busca || "").indexOf(q) !== -1;
        b.hidden = !sale;
        if (sale) visibles++;
      });

      var nada = document.getElementById("sin-color");
      if (nada) nada.hidden = visibles !== 0;
    });
  }

  function letreroColor(c) {
    return escapar(c.nombre) +
           (c.encargo ? ' <span class="sello-encargo">Por encargo</span>' : "");
  }

  function textoDelBoton(c) {
    return (c && c.encargo) ? "Preguntar cuándo llega" : "Consultar este material";
  }

  // Para el WhatsApp: que el mensaje diga el color que estaba mirando.
  function conColor(p, c) {
    var copia = {};
    Object.keys(p).forEach(function (k) { copia[k] = p[k]; });
    copia.nombre = p.nombre + " · " + c.nombre;
    if (c.encargo) {
      copia.mensajeWasap =
        "Hola, los vi en su página web. Vi que " + copia.nombre +
        " está por encargo. ¿En cuánto me lo pueden conseguir?";
    }
    return copia;
  }

  function bloque(titulo, valor) {
    if (!valor) return "";
    return '<div class="dato"><span>' + titulo + '</span><p>' + valor + '</p></div>';
  }

  function cerrarFicha() {
    coloresAbiertos = [];
    productoAbierto = null;
    ventana.hidden = true;
    document.body.classList.remove("sin-scroll");
    if (ultimoFoco) ultimoFoco.focus();
  }

  function conectarVentana() {
    ventana.querySelectorAll("[data-cerrar]").forEach(function (b) {
      b.addEventListener("click", cerrarFicha);
    });
    document.addEventListener("keydown", function (e) {
      if (ventana.hidden || !coloresAbiertos.length) return;

      // si está escribiendo en el buscador, las flechas son suyas
      var don = document.activeElement;
      if (don && /^(INPUT|TEXTAREA|SELECT)$/.test(don.tagName)) return;

      if (e.key === "ArrowLeft")  { e.preventDefault(); elegirColor(indiceColor - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); elegirColor(indiceColor + 1, true); }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !ventana.hidden) cerrarFicha();
    });
  }

  /* ---------- Lo que el asistente necesita de acá ----------
     "Ver los cueros que tenemos": deja el catálogo filtrado por esa
     familia, con el buscador limpio, y baja hasta ahí. */
  window.CATALOGO = {
    cuantosEn: function (id) { return cuantosEn(id); },
    verFamilia: function (id) {
      if (cuantosEn(id) === 0) {
        var f = familias.find(function (x) { return x.id === id; });
        if (f) { preguntarPorFamilia(f); return; }
      }
      filtro = id;
      texto  = "";
      buscadores.forEach(function (i) { i.value = ""; });
      dibujarFiltros();
      dibujar();
      var sec = document.getElementById("catalogo");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
})();
