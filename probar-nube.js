/* ===========================================================
   Multi/ATE — revisar que la nube esté bien puesta

   No cambia nada: solo mira y te dice qué falta.
   Se abre con el botón PROBAR-NUBE.bat (o: node probar-nube.js)
   =========================================================== */

const fs   = require("fs");
const path = require("path");

const ARCHIVO = path.join(__dirname, "js", "config.js");

(async function () {
  console.log("");
  console.log("  REVISIÓN DE LA NUBE");
  console.log("  ===================");
  console.log("");

  const cfg = leerConfig();
  if (!cfg) return;

  const nube = cfg.nube || {};
  if (!nube.url || !nube.clave) {
    console.log("  ✖ Todavía no hay nube conectada.");
    console.log("    Abre el botón CONECTAR-NUBE.bat y pega los dos datos.");
    console.log("");
    console.log("    (La web pública funciona igual sin esto: muestra los textos");
    console.log("     que trae index.html. Lo único que no anda es el panel.)");
    console.log("");
    return;
  }

  const url = nube.url.replace(/\/+$/, "");
  console.log("  Proyecto: " + url);
  console.log("");

  // 1) ¿Responde y existe la tabla?
  let filas = null;
  try {
    const r = await fetch(url + "/rest/v1/contenido?select=clave,valor", {
      headers: { apikey: nube.clave, Authorization: "Bearer " + nube.clave }
    });
    if (r.status === 401 || r.status === 403) {
      console.log("  ✖ La clave no sirve para este proyecto (o no es la 'anon public').");
      return cerrar();
    }
    if (!r.ok) {
      const t = await r.text();
      if (/does not exist|schema cache/i.test(t) || r.status === 404) {
        console.log("  ✖ Falta la tabla 'contenido'.");
        console.log("    Corre supabase/esquema.sql en el SQL Editor de Supabase.");
        return cerrar();
      }
      console.log("  ✖ Supabase respondió " + r.status + ": " + t.slice(0, 160));
      return cerrar();
    }
    filas = await r.json();
    console.log("  ✔ La tabla 'contenido' responde. Textos guardados: " + filas.length);
  } catch (e) {
    console.log("  ✖ No pude llegar al proyecto: " + e.message);
    return cerrar();
  }

  // 2) ¿Está el balde de fotos y es público?
  try {
    const r = await fetch(url + "/storage/v1/object/public/fotos/_prueba_inexistente.jpg");
    if (r.status === 400 || r.status === 404) {
      console.log("  ✔ El balde 'fotos' está y se puede ver desde fuera.");
    } else {
      console.log("  ? El balde 'fotos' contestó " + r.status + " (revísalo en Storage si las fotos no se ven).");
    }
  } catch (e) {
    console.log("  ? No pude revisar el balde 'fotos': " + e.message);
  }

  // 3) ¿Alguien puede escribir sin tener sesión? (no debería)
  try {
    const r = await fetch(url + "/rest/v1/contenido", {
      method: "POST",
      headers: {
        apikey: nube.clave,
        Authorization: "Bearer " + nube.clave,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify([{ clave: "_prueba_de_seguridad", valor: "x" }])
    });
    if (r.ok) {
      console.log("");
      console.log("  ⚠ OJO: se pudo escribir SIN iniciar sesión.");
      console.log("    Las reglas no están puestas. Corre de nuevo supabase/esquema.sql.");
      console.log("    (Borra la fila '_prueba_de_seguridad' de la tabla.)");
    } else {
      console.log("  ✔ Sin sesión no se puede escribir. Las reglas están bien.");
    }
  } catch (e) {
    console.log("  ? No pude probar la escritura: " + e.message);
  }

  // 4) Qué textos están pisados desde el panel
  if (filas && filas.length) {
    console.log("");
    console.log("  Editado desde el panel:");
    filas.slice(0, 40).forEach((f) => {
      const v = (f.valor || "").replace(/\s+/g, " ");
      console.log("    · " + f.clave + " = " + (v.length > 60 ? v.slice(0, 60) + "..." : v));
    });
  }

  cerrar();
})();

function leerConfig() {
  try {
    const src = fs.readFileSync(ARCHIVO, "utf8");
    const window = {};                 // config.js escribe en window.CONFIG
    eval(src);                         // es nuestro propio archivo, no viene de fuera
    return window.CONFIG || null;
  } catch (e) {
    console.log("  ✖ No pude leer js/config.js: " + e.message);
    return null;
  }
}

function cerrar() {
  console.log("");
}
