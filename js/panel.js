/* ===========================================================
   Multi/ATE — panel de edición

   Cómo funciona, en dos líneas:
   lee el propio index.html para saber qué se puede editar (todo lo
   que tenga data-t o data-img), y guarda lo que escribas en la tabla
   "contenido" de Supabase. La web pública lee esa misma tabla.

   Así no hay dos listas que se puedan desincronizar: la lista de
   campos ES la página.
   =========================================================== */

(function () {
  "use strict";

  var cfg   = (window.CONFIG || {});
  var nube  = cfg.nube || {};
  var API   = (nube.url || "").replace(/\/+$/, "");
  var CLAVE = nube.clave || "";
  var BALDE = "fotos";                 // el bucket de Supabase Storage

  var token = null;
  var campos = [];                     // [{clave, etiqueta, grupo, tipo, actual}]
  var guardados = {};                  // lo que ya está en la nube

  var GRUPOS = {
    "inicio":     "Portada",
    "franja":     "Las cuatro ventajas",
    "materiales": "Materiales",
    "comprar":    "Cómo comprar",
    "tienda":     "La tienda",
    "ubicacion":  "Ubicación y contacto",
    "pie":        "Pie de página"
  };
  var ORDEN = ["inicio", "franja", "materiales", "comprar", "tienda", "ubicacion", "pie"];

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Arranque ---------- */
  if (!API || !CLAVE) {
    $("sin-nube").hidden = false;
    return;
  }

  token = leerToken();
  if (token) abrirEditor(); else $("entrar").hidden = false;

  /* ---------- Entrar ---------- */
  $("forma-entrar").addEventListener("submit", function (e) {
    e.preventDefault();
    var aviso = $("aviso-entrar");
    aviso.hidden = true;

    pedir("/auth/v1/token?grant_type=password", {
      metodo: "POST",
      cuerpo: { email: $("correo").value.trim(), password: $("clave").value }
    })
      .then(function (r) {
        if (!r || !r.access_token) throw new Error("Correo o clave incorrectos.");
        token = r.access_token;
        guardarToken(token);
        $("clave").value = "";
        $("entrar").hidden = true;
        abrirEditor();
      })
      .catch(function (err) {
        aviso.textContent = err.message || "No se pudo entrar.";
        aviso.hidden = false;
      });
  });

  $("salir").addEventListener("click", function () {
    token = null;
    guardarToken(null);
    location.reload();
  });

  /* ---------- Editor ---------- */
  function abrirEditor() {
    $("salir").hidden = false;
    $("editor").hidden = false;

    Promise.all([leerLaPagina(), leerGuardados()])
      .then(dibujar)
      .catch(function (err) { avisar(err.message || "No se pudo cargar.", false); });

    $("guardar").addEventListener("click", guardar);
    $("guardar2").addEventListener("click", guardar);
  }

  // Lee index.html y saca de ahí todos los campos editables.
  function leerLaPagina() {
    return fetch("index.html", { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var vistos = {};
        campos = [];

        doc.querySelectorAll("[data-t], [data-img]").forEach(function (el) {
          var esFoto = el.hasAttribute("data-img");
          var clave  = el.getAttribute(esFoto ? "data-img" : "data-t");
          if (!clave || vistos[clave]) return;
          vistos[clave] = true;

          campos.push({
            clave:    clave,
            etiqueta: el.getAttribute("data-etiqueta") || clave,
            tipo:     esFoto ? "foto" : "texto",
            actual:   esFoto ? el.getAttribute("src") : el.textContent.trim(),
            grupo:    grupoDe(el)
          });
        });
      });
  }

  function grupoDe(el) {
    var sec = el.closest("section");
    if (!sec) return "pie";
    if (sec.id) return sec.id;
    if (sec.classList.contains("franja")) return "franja";
    return "pie";
  }

  function leerGuardados() {
    return pedir("/rest/v1/contenido?select=clave,valor").then(function (filas) {
      guardados = {};
      (filas || []).forEach(function (f) { guardados[f.clave] = f.valor; });
    });
  }

  function dibujar() {
    var caja = $("campos");
    caja.innerHTML = "";

    ORDEN.forEach(function (g, i) {
      var delGrupo = campos.filter(function (c) { return c.grupo === g; });
      if (!delGrupo.length) return;

      var det = document.createElement("details");
      det.className = "grupo";
      if (i === 0) det.open = true;

      var sum = document.createElement("summary");
      sum.textContent = GRUPOS[g] || g;
      det.appendChild(sum);

      var cuerpo = document.createElement("div");
      cuerpo.className = "grupo-cuerpo";
      delGrupo.forEach(function (c) { cuerpo.appendChild(unCampo(c)); });
      det.appendChild(cuerpo);

      caja.appendChild(det);
    });
  }

  function unCampo(c) {
    var fila = document.createElement("div");
    fila.className = "campo";

    var nombre = document.createElement("label");
    nombre.className = "campo-nombre";
    nombre.textContent = c.etiqueta;
    nombre.htmlFor = "c_" + c.clave;
    fila.appendChild(nombre);

    if (c.tipo === "foto") {
      var caja = document.createElement("div");
      caja.className = "campo-foto";

      var vista = document.createElement("img");
      vista.className = "vista";
      vista.alt = "";
      vista.src = guardados[c.clave] || c.actual;

      var lado = document.createElement("div");
      lado.className = "lado";

      var archivo = document.createElement("input");
      archivo.type = "file";
      archivo.accept = "image/*";
      archivo.id = "c_" + c.clave;
      archivo.dataset.clave = c.clave;
      archivo.className = "subir";

      var nota = document.createElement("p");
      nota.className = "campo-actual";
      nota.textContent = "Ahora: " + (guardados[c.clave] || c.actual);

      archivo.addEventListener("change", function () {
        if (archivo.files && archivo.files[0]) {
          vista.src = URL.createObjectURL(archivo.files[0]);
          nota.textContent = "Se subirá al guardar: " + archivo.files[0].name;
        }
      });

      lado.appendChild(archivo);
      lado.appendChild(nota);
      caja.appendChild(vista);
      caja.appendChild(lado);
      fila.appendChild(caja);
    } else {
      var texto = document.createElement("textarea");
      texto.id = "c_" + c.clave;
      texto.dataset.clave = c.clave;
      texto.className = "escribir";
      texto.rows = c.actual.length > 90 ? 3 : 2;
      texto.value = guardados[c.clave] || c.actual;
      fila.appendChild(texto);
    }

    return fila;
  }

  /* ---------- Guardar ---------- */
  function guardar() {
    avisar("Guardando...", true);

    var textos = [].slice.call(document.querySelectorAll(".escribir"))
      .map(function (t) { return { clave: t.dataset.clave, valor: t.value.trim() }; })
      .filter(function (f) { return f.valor !== ""; });

    var subidas = [].slice.call(document.querySelectorAll(".subir"))
      .filter(function (i) { return i.files && i.files[0]; })
      .map(subirFoto);

    Promise.all(subidas)
      .then(function (fotos) {
        return pedir("/rest/v1/contenido", {
          metodo: "POST",
          cuerpo: textos.concat(fotos),
          extra: { Prefer: "resolution=merge-duplicates,return=minimal" }
        });
      })
      .then(function () { return leerGuardados(); })
      .then(function () {
        dibujar();
        avisar("Listo. La web ya muestra los cambios (refresca la página pública).", true);
      })
      .catch(function (err) {
        avisar("No se pudo guardar: " + (err.message || "error desconocido"), false);
      });
  }

  function subirFoto(input) {
    var archivo = input.files[0];
    var limpio  = archivo.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    var ruta    = input.dataset.clave.replace(/[^a-z0-9]+/gi, "-") + "-" + Date.now() + "-" + limpio;

    return fetch(API + "/storage/v1/object/" + BALDE + "/" + ruta, {
      method: "POST",
      headers: {
        apikey: CLAVE,
        Authorization: "Bearer " + token,
        "Content-Type": archivo.type || "application/octet-stream",
        "x-upsert": "true"
      },
      body: archivo
    }).then(function (r) {
      if (!r.ok) throw new Error("no se pudo subir la foto " + archivo.name);
      return {
        clave: input.dataset.clave,
        valor: API + "/storage/v1/object/public/" + BALDE + "/" + ruta
      };
    });
  }

  /* ---------- Cosas chicas ---------- */
  function pedir(ruta, op) {
    op = op || {};
    var cab = {
      apikey: CLAVE,
      Authorization: "Bearer " + (token || CLAVE),
      "Content-Type": "application/json"
    };
    if (op.extra) Object.keys(op.extra).forEach(function (k) { cab[k] = op.extra[k]; });

    return fetch(API + ruta, {
      method: op.metodo || "GET",
      headers: cab,
      body: op.cuerpo ? JSON.stringify(op.cuerpo) : undefined
    }).then(function (r) {
      if (r.status === 401 || r.status === 403) {
        guardarToken(null);
        throw new Error("La sesión venció. Vuelve a entrar.");
      }
      if (!r.ok) {
        return r.text().then(function (t) { throw new Error(recortar(t)); });
      }
      return r.status === 204 ? null : r.json().catch(function () { return null; });
    });
  }

  function recortar(t) {
    try { var j = JSON.parse(t); return j.message || j.error_description || j.msg || t; }
    catch (e) { return (t || "").slice(0, 160); }
  }

  function avisar(texto, bien) {
    var a = $("aviso-editor");
    a.textContent = texto;
    a.className = "aviso" + (bien ? " bien" : "");
    a.hidden = false;
  }

  function leerToken() {
    try { return sessionStorage.getItem("multiate_token"); } catch (e) { return null; }
  }
  function guardarToken(t) {
    try { t ? sessionStorage.setItem("multiate_token", t) : sessionStorage.removeItem("multiate_token"); }
    catch (e) { /* navegador en modo privado: solo no recuerda la sesión */ }
  }
})();
