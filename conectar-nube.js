/* ===========================================================
   Multi/ATE — conectar la web con Supabase

   Te pide los dos datos, los PRUEBA de verdad contra tu proyecto
   y recién entonces los guarda en js/config.js.
   Se abre con el botón CONECTAR-NUBE.bat (o: node conectar-nube.js)
   =========================================================== */

const fs       = require("fs");
const path     = require("path");
const readline = require("readline");

const ARCHIVO = path.join(__dirname, "js", "config.js");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const preguntar = (texto) => new Promise((ok) => rl.question(texto, (r) => ok(r.trim())));

(async function () {
  console.log("");
  console.log("  CONECTAR LA WEB CON LA NUBE (Supabase)");
  console.log("  ======================================");
  console.log("");
  console.log("  Los dos datos están en Supabase:");
  console.log("  Project Settings  ->  API");
  console.log("");

  const url = limpiarUrl(await preguntar("  1) Project URL  (https://xxxxx.supabase.co) : "));
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(url)) {
    return salir("Esa no parece la Project URL. Tiene que verse así: https://abcdefgh.supabase.co");
  }

  const clave = (await preguntar("  2) Clave anon public                        : ")).trim();
  if (clave.length < 30) {
    return salir("Esa clave es muy corta. Copia la fila que dice 'anon' / 'public', no la 'service_role'.");
  }
  if (/service_role/i.test(clave)) {
    return salir("Ésa es la service_role y NO va en la web: da permiso total. Copia la 'anon public'.");
  }

  console.log("");
  console.log("  Probando la conexión...");
  const prueba = await probar(url, clave);

  if (prueba.estado === "sin-tabla") {
    console.log("");
    console.log("  ⚠ Conecté con tu proyecto, pero todavía no existe la tabla 'contenido'.");
    console.log("    Falta correr supabase/esquema.sql en el SQL Editor de Supabase.");
    const igual = await preguntar("    ¿Guardo igual los datos? (s/n): ");
    if (igual.toLowerCase() !== "s") return salir("No guardé nada. Corre el esquema y vuelve a abrir este botón.");
  } else if (prueba.estado !== "bien") {
    return salir(prueba.mensaje);
  }

  guardar(url, clave);

  console.log("");
  console.log("  ✔ Guardado en js/config.js");
  console.log("");
  console.log("  Ahora:");
  console.log("    1. node servidor.js");
  console.log("    2. abre http://localhost:4600/panel.html");
  console.log("    3. entra con el correo y la clave del usuario que creaste en Supabase");
  console.log("");
  rl.close();
})();

/* ---------- Partes ---------- */

function limpiarUrl(u) {
  return u.replace(/\/+$/, "").replace(/^http:/, "https:");
}

async function probar(url, clave) {
  try {
    const r = await fetch(url + "/rest/v1/contenido?select=clave&limit=1", {
      headers: { apikey: clave, Authorization: "Bearer " + clave }
    });

    if (r.ok) {
      const filas = await r.json();
      console.log("  ✔ Conectado. La tabla 'contenido' existe (" + filas.length + " fila/s a la vista).");
      return { estado: "bien" };
    }
    if (r.status === 401 || r.status === 403) {
      return { estado: "clave", mensaje: "La clave no sirve para ese proyecto. Revisa que sea la 'anon public' del MISMO proyecto." };
    }
    if (r.status === 404) {
      return { estado: "sin-tabla" };
    }
    const texto = await r.text();
    if (/does not exist|schema cache/i.test(texto)) return { estado: "sin-tabla" };
    return { estado: "otro", mensaje: "Supabase respondió " + r.status + ": " + texto.slice(0, 160) };
  } catch (e) {
    return { estado: "red", mensaje: "No pude llegar a esa dirección. ¿Está bien escrita y hay internet? (" + e.message + ")" };
  }
}

function guardar(url, clave) {
  let texto = fs.readFileSync(ARCHIVO, "utf8");

  const antes = texto;
  texto = texto.replace(/(nube:\s*\{[\s\S]*?url:\s*)"[^"]*"/, '$1"' + url + '"');
  texto = texto.replace(/(nube:\s*\{[\s\S]*?clave:\s*)"[^"]*"/, '$1"' + clave + '"');

  if (texto === antes) {
    console.log("");
    console.log("  ⚠ No encontré dónde escribirlos en js/config.js.");
    console.log("    Pégalos tú mismo adentro de 'nube':");
    console.log('      url:   "' + url + '",');
    console.log('      clave: "' + clave + '"');
    return;
  }

  fs.copyFileSync(ARCHIVO, ARCHIVO + ".bak");   // por si acaso
  fs.writeFileSync(ARCHIVO, texto, "utf8");
}

function salir(mensaje) {
  console.log("");
  console.log("  ✖ " + mensaje);
  console.log("");
  rl.close();
  process.exitCode = 1;
}
